import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { authRoutes, onboardingRoutes } from "./constant";
import { getOnboardingRedirectPath } from "./helpers/routeHelpers";
import {
  PENDING_CHECKOUT_COOKIE,
  PENDING_CHECKOUT_MAX_AGE,
  serializePendingCheckout,
  toPendingCheckout,
} from "./helpers/pendingCheckout";

/**
 * `/subscribe` is where the marketing site's pricing CTAs land: it reads `?plan=&interval=`,
 * mints a Stripe Checkout session and forwards to it. Unlike every other gated route, the
 * query string IS the request — bouncing a visitor to auth or onboarding without it loses
 * the plan they picked, and `AuthService.handleCallback` drops `redirectTo` entirely for a
 * first-time signup. So each redirect out of this path stamps the intent on a cookie for
 * `WelcomePage` to resume from. See helpers/pendingCheckout.ts.
 */
const SUBSCRIBE_PATH = "/subscribe";

/**
 * Copies a valid `?plan=&interval=` onto the outgoing redirect; a no-op for any other route
 * or an unrecognised pair, so an unrelated page carrying a `?plan=` cannot plant an intent.
 */
function stampPendingCheckout(response: NextResponse, request: NextRequest): NextResponse {
  if (request.nextUrl.pathname !== SUBSCRIBE_PATH) return response;

  const params = request.nextUrl.searchParams;
  const intent = toPendingCheckout(params.get("plan"), params.get("interval"));
  if (!intent) return response;

  response.cookies.set(PENDING_CHECKOUT_COOKIE, serializePendingCheckout(intent), {
    maxAge: PENDING_CHECKOUT_MAX_AGE,
    path: "/",
    sameSite: "lax",
  });
  return response;
}

export async function proxy(request: NextRequest) {
  const token = request.cookies.get("accessToken")?.value;
  const { pathname } = request.nextUrl;
  const isSubscribe = pathname === SUBSCRIBE_PATH;

  // 0. The OAuth callback, the invite page, and the guest magic-link/sign-in
  // pages must run regardless of auth state. The callback/invite let a signed-in
  // user complete an invite (the rules below would otherwise bounce them home
  // before the code is exchanged); the guest pages must be reachable while
  // logged out so a guest can sign in passwordlessly.
  if (
    pathname === "/auth/callback" ||
    pathname.startsWith("/invite/") ||
    pathname === "/guest" ||
    pathname.startsWith("/guest/")
  ) {
    return NextResponse.next();
  }

  // 0.1 Legacy /back-office links (kebab-case) permanently move to the
  // camelCase /backOffice client namespace. The API prefix stays kebab-case
  // (/back-office/auth/*) — this only redirects the browser-facing routes.
  // Preserve the search string (e.g. ?status=paid, ?redirectTo=...).
  if (pathname === "/back-office" || pathname.startsWith("/back-office/")) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.replace("/back-office", "/backOffice");
    return NextResponse.redirect(url, 307);
  }

  // 0.2 The staff sign-in page must always be reachable, independent of any
  // customer auth state. It is deliberately NOT added to `authRoutes` in
  // constant.ts: the onboarding_finished fast-path a few lines down
  // redirects every authRoutes member to "/" once a customer has finished
  // onboarding in this browser, which would make the staff sign-in page
  // unreachable to an operator sharing that browser. So this check has to
  // stand on its own, ahead of both the token gate and the onboarding gate.
  if (pathname === "/backOffice/signIn") {
    return NextResponse.next();
  }

  // 0.3 Every other /backOffice/* route (subscriptions, plans, users,
  // changePassword, ...) gates on the staff session cookie — never on the
  // customer `accessToken`. A signed-in customer holding no staff cookie is
  // treated exactly like an anonymous visitor; that is the regression guard
  // for the old `isOwner` leak from customer session/role data (ADR-001).
  if (pathname === "/backOffice" || pathname.startsWith("/backOffice/")) {
    const boToken = request.cookies.get("boAccessToken")?.value;
    if (!boToken) {
      const signInUrl = new URL("/backOffice/signIn", request.url);
      // Pathname only — deliberately NOT `request.nextUrl.search`.
      //
      // The back-office search boxes put their raw term in `?q=`, and both prompt the
      // operator for a payer email ("Search workspace, payer email or Stripe id"). Carrying
      // the query string forward would put a customer's email in the URL of an
      // *unauthenticated* route, where it reaches the address bar, browser history, and the
      // access logs and `Referer` headers of the sign-in page. Losing the filters across a
      // re-auth is the cheaper of the two costs.
      signInUrl.searchParams.set("redirectTo", pathname);
      return NextResponse.redirect(signInUrl);
    }
    // 0.4 Staff session confirmed — return here, before the customer
    // onboarding logic below. That logic fetches /onboarding/status and can
    // force a redirect to /onboarding; a staff session must never reach it.
    return NextResponse.next();
  }

  // 1. if no token redirect to login page
  if (!token) {
    if (authRoutes.includes(pathname) || pathname.startsWith("/invite/")) {
      return NextResponse.next();
    }
    // `/subscribe` goes to signup rather than login: it is an acquisition path, and its
    // visitor usually has no account yet. Either page works — `handleCallback` creates the
    // user regardless of `action` — so this only picks the honest copy ("Sign up with
    // Outlook"). It is also the one route whose search string is carried into `redirectTo`;
    // everywhere else stays pathname-only so a back-office `?q=<payer email>` never reaches
    // an unauthenticated URL (see the note on the /backOffice gate above). `plan` and
    // `interval` are not personal data.
    const authUrl = new URL(isSubscribe ? "/signup" : "/login", request.url);
    authUrl.searchParams.set(
      "redirectTo",
      isSubscribe ? `${pathname}${request.nextUrl.search}` : pathname,
    );
    return stampPendingCheckout(NextResponse.redirect(authUrl), request);
  }

  // 1.5 Quick bypass if onboarding is already finished (cached in cookie)
  const onboardingFinished =
    request.cookies.get("onboarding_finished")?.value === "true";

  if (onboardingFinished) {
    if (
      onboardingRoutes.includes(pathname) ||
      authRoutes.includes(pathname) ||
      pathname.startsWith("/onboarding/")
    ) {
      return NextResponse.redirect(new URL("/", request.url));
    }
    return NextResponse.next();
  }

  try {
    // 2. fetch latest onboarding status (cache disabled)
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_API}/onboarding/status`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Cache-Control": "no-cache, no-store, must-revalidate",
        },
        cache: "no-store",
      },
    );

    const result = await res.json();

    // 3. if no workspace (403 Error) redirect to onboarding
    if (res.status === 403) {
      if (pathname === "/onboarding") return NextResponse.next();
      return stampPendingCheckout(
        NextResponse.redirect(new URL("/onboarding", request.url)),
        request,
      );
    }

    if (result?.success && result?.data) {
      const status = result.data;
      const redirectPath = getOnboardingRedirectPath(status);

      // 4. user completed onboarding?
      const isFinished = status.completed || status.steps?.trialStarted;

      let response: NextResponse;

      if (isFinished) {
        // if completed, block auth and onboarding routes
        if (
          pathname.startsWith("/onboarding") ||
          authRoutes.includes(pathname)
        ) {
          response = NextResponse.redirect(new URL("/", request.url));
        } else {
          response = NextResponse.next();
        }

        // Set cookie for quick bypass in subsequent requests
        response.cookies.set("onboarding_finished", "true", {
          maxAge: 30 * 24 * 60 * 60, // 30 days
          path: "/",
        });

        return response;
      } else {
        // 5. if onboarding not completed

        // if on login/signup page, redirect to appropriate onboarding step
        // if (authRoutes.includes(pathname)) {
        //   return NextResponse.redirect(new URL(redirectPath, request.url));
        // }

        // allow movement inside onboarding folder (back button support)
        if (
          onboardingRoutes.includes(pathname) ||
          pathname.startsWith("/onboarding/")
        ) {
          return NextResponse.next();
        }

        // if trying to access any other protected page, redirect to appropriate step

        // if (pathname !== redirectPath) {
        //   return NextResponse.redirect(new URL(redirectPath, request.url));
        // }
        return stampPendingCheckout(
          NextResponse.redirect(new URL(redirectPath, request.url)),
          request,
        );
      }
    }
  } catch (error) {
    console.error("Proxy error fetching onboarding status:", error);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|assets|public).*)"],
};
