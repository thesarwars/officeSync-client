import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { authRoutes, onboardingRoutes } from "./constant";
import { getOnboardingRedirectPath } from "./helpers/routeHelpers";

export async function proxy(request: NextRequest) {
  const token = request.cookies.get("accessToken")?.value;
  const { pathname } = request.nextUrl;

  // 1. No Access Token
  if (!token) {
    // Allow access to auth routes only
    if (authRoutes.includes(pathname)) {
      return NextResponse.next();
    }
    // Redirect everything else to login
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // 2. Access Token Available
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_API}/onboarding/status`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    const result = await res.json();

    if (res.status === 403) {
      // 403 Forbidden: Workspace context is required -> Force to /onboarding
      if (pathname === "/onboarding") {
        return NextResponse.next();
      }
      return NextResponse.redirect(new URL("/onboarding", request.url));
    }

    if (result?.success && result?.data) {
      const status = result.data;
      const redirectPath = getOnboardingRedirectPath(status);

      if (status.completed) {
        // Logged in & Completed: Block auth and onboarding routes
        if (
          authRoutes.includes(pathname) ||
          onboardingRoutes.includes(pathname)
        ) {
          return NextResponse.redirect(new URL("/", request.url));
        }
      } else {
        // Logged in & NOT Completed: 
        // 1. Allow movement WITHIN onboarding routes
        if (onboardingRoutes.includes(pathname)) {
          return NextResponse.next();
        }

        // 2. Otherwise, force them to the correct onboarding step if trying to access dashboard/other routes
        if (pathname !== redirectPath) {
          return NextResponse.redirect(new URL(redirectPath, request.url));
        }
      }
    }
  } catch (error) {
    console.error("Proxy error fetching onboarding status:", error);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public (assets folder)
     */
    "/((?!api|_next/static|_next/image|favicon.ico|assets|public).*)",
  ],
};
