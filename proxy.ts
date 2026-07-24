import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { authRoutes, onboardingRoutes } from "./constant";
import { getOnboardingRedirectPath } from "./helpers/routeHelpers";

export async function proxy(request: NextRequest) {
  const token = request.cookies.get("accessToken")?.value;
  const { pathname } = request.nextUrl;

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

  // 1. if no token redirect to login page
  if (!token) {
    if (authRoutes.includes(pathname) || pathname.startsWith("/invite/")) {
      return NextResponse.next();
    }
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirectTo", pathname);
    return NextResponse.redirect(loginUrl);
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
      return NextResponse.redirect(new URL("/onboarding", request.url));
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
        return NextResponse.redirect(new URL(redirectPath, request.url));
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
