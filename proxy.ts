import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { authRoutes, onboardingRoutes } from "./constant";
import { getOnboardingRedirectPath } from "./helpers/routeHelpers";

export async function proxy(request: NextRequest) {
  const token = request.cookies.get("accessToken")?.value;
  const { pathname } = request.nextUrl;

  // 1. if no token redirect to login page
  if (!token) {
    if (authRoutes.includes(pathname) || pathname.startsWith("/invite/")) {
      return NextResponse.next();
    }
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirectTo", pathname);
    return NextResponse.redirect(loginUrl);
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
        cache: 'no-store',
      }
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

      if (isFinished) {
        // if completed, block auth and onboarding routes
        if (pathname.startsWith("/onboarding") || authRoutes.includes(pathname)) {
          return NextResponse.redirect(new URL("/", request.url));
        }
      } else {
        // 5. if onboarding not completed (here your timing is fixed)
        
        // safety bypass: if user is already on homepage (pathname === "/"), 
        // don't send him back for database update
        if (pathname === "/") {
          return NextResponse.next();
        }

        // if on login/signup page, redirect to appropriate onboarding step
        if (authRoutes.includes(pathname)) {
          return NextResponse.redirect(new URL(redirectPath, request.url));
        }

        // allow movement inside onboarding folder (back button support)
        if (onboardingRoutes.includes(pathname) || pathname.startsWith("/onboarding/")) {
          return NextResponse.next();
        }

        // if trying to access any other protected page, redirect to appropriate step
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
    "/((?!api|_next/static|_next/image|favicon.ico|assets|public).*)",
  ],
};


// import { NextResponse } from "next/server";
// import type { NextRequest } from "next/server";
// import { authRoutes, onboardingRoutes } from "./constant";
// import { getOnboardingRedirectPath } from "./helpers/routeHelpers";

// export async function proxy(request: NextRequest) {
//   const token = request.cookies.get("accessToken")?.value;
//   const { pathname } = request.nextUrl;

//   // 1. No Access Token
//   if (!token) {
//     // Allow access to auth routes only
//     if (authRoutes.includes(pathname) || pathname.startsWith("/invite/")) {
//       return NextResponse.next();
//     }
//     // Redirect everything else to login with the intended destination
//     const loginUrl = new URL("/login", request.url);
//     loginUrl.searchParams.set("redirectTo", pathname);
//     return NextResponse.redirect(loginUrl);
//     // return NextResponse.next(); // Allow proceeding to see the error page/logs
//   }

//   // 2. Access Token Available
//   try {
//     const res = await fetch(
//       `${process.env.NEXT_PUBLIC_BASE_API}/onboarding/status`,
//       {
//         headers: {
//           Authorization: `Bearer ${token}`,
//         },
//         cache: 'no-store',
//       }
//     );
//     //console.log("Onboarding status from proxy:", res);
    
//     // Handle 401 - Token is invalid or expired
//     // if (res.status === 401) {
//     //   // Clear the invalid token and redirect to login
//     //   const response = NextResponse.redirect(new URL("/login", request.url));
//     //   response.cookies.delete("accessToken");
//     //   response.cookies.delete("refreshToken");
//     //   return response;
//     // }

//     const result = await res.json();

//     if (res.status === 403) {
//       // 403 Forbidden: Workspace context is required -> Force to /onboarding
//       if (pathname === "/onboarding") {
//         return NextResponse.next();
//       }
//       return NextResponse.redirect(new URL("/onboarding", request.url));
//     }

//     if (result?.success && result?.data) {
//       const status = result.data;
//       const redirectPath = getOnboardingRedirectPath(status);

//       if (status.completed || status.steps?.trialStarted) {
//         // Logged in & Completed: Block auth and onboarding routes
//         if (
//           authRoutes.includes(pathname) ||
//           onboardingRoutes.includes(pathname)
//         ) {
//           return NextResponse.redirect(new URL("/", request.url));
//         }
//       } else {
//         // Logged in & NOT Completed: 
//         // 1. If on auth route, redirect to appropriate onboarding step
//         if (authRoutes.includes(pathname)) {
//           return NextResponse.redirect(new URL(redirectPath, request.url));
//         }

//         // 2. Allow movement WITHIN onboarding routes (for back button support)
//         if (onboardingRoutes.includes(pathname)) {
//           return NextResponse.next();
//         }

//         // 3. Otherwise, force them to the correct onboarding step if trying to access dashboard/other routes
//         if (pathname !== redirectPath) {
//           return NextResponse.redirect(new URL(redirectPath, request.url));
//         }
//       }
//     }
//   } catch (error) {
//     console.error("Proxy error fetching onboarding status:", error);
//     // On error, allow the request to proceed to avoid blocking the user
//     // The axios interceptor will handle auth errors on subsequent API calls
//   }

//   return NextResponse.next();
// }

// export const config = {
//   matcher: [
   
//     "/((?!api|_next/static|_next/image|favicon.ico|assets|public).*)",
//   ],
// };
