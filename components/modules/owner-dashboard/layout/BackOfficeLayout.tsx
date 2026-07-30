"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAppDispatch } from "@/lib/hook";
import { useGetBackofficeMeQuery } from "@/lib/api/backofficeApi";
import { setBackofficeStaff } from "@/lib/slice/backofficeUserSlice";
import { clearBackofficeSession } from "@/helpers/backofficeSessionHelper";
import OwnerSidebar from "./OwnerSidebar";
import OwnerMobileSidebar from "./OwnerMobileSidebar";
import BackOfficeTopbar from "./BackOfficeTopbar";
import BackOfficeTopNavigation from "./BackOfficeTopNavigation";
import BackOfficeBottomNavigation from "./BackOfficeBottomNavigation";

// Shape of the error object returned by helpers/axios/backofficeBaseQuery.ts —
// `{ status, data }`, mirroring axiosBaseQuery.ts. Declared locally rather than
// imported: the baseQuery's ErrorType generic is `unknown`, so the hook's `error`
// field has no exported type to reuse.
interface BackofficeQueryError {
  status?: number;
  data?: { message?: string };
}

const isBackofficeQueryError = (
  error: unknown
): error is BackofficeQueryError =>
  typeof error === "object" && error !== null && "status" in error;

const FullScreenLoader = () => (
  <div className="flex h-screen w-full items-center justify-center bg-gray-50">
    <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-200 border-t-blue-600" />
  </div>
);

const BackOfficeLayout = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Authority: GET /back-office/auth/me. A stale persisted slice can outlive an
  // account being deactivated between sessions (the backend re-checks `is_active`
  // per request), so this probe always runs, even when the fast path already has a
  // staff object to render with.
  // `refetchOnMountOrArgChange` is required, not a nicety. Without it, a cached `me`
  // entry (kept for `keepUnusedDataFor`) is replayed on remount: after a successful
  // forced rotation, the layout would remount, read a cached `mustChangePassword: true`,
  // overwrite the slice the change-password form just corrected, and bounce the operator
  // straight back to the form — where their now-current password reads as incorrect.
  const {
    data: meData,
    error: meError,
    isLoading: isMeLoading,
    isFetching: isMeFetching,
  } = useGetBackofficeMeQuery(undefined, { refetchOnMountOrArgChange: true });

  const meStatus = isBackofficeQueryError(meError) ? meError.status : undefined;
  const sessionInvalid = meStatus === 401 || meStatus === 403;
  // Settled with something other than 401/403 — network down, 500, 503-unconfigured.
  // Deliberately NOT treated as "carry on with the persisted slice": see the render gate.
  const sessionUnverifiable = meError !== undefined && !sessionInvalid;

  const meProfile = meData?.data;

  // Keep the persisted slice in sync with the authoritative response (role,
  // permissions, mustChangePassword can all change server-side between sessions).
  useEffect(() => {
    if (meProfile) {
      dispatch(
        setBackofficeStaff({
          id: meProfile.id,
          email: meProfile.email,
          fullName: meProfile.fullName,
          role: meProfile.role,
          permissions: meProfile.permissions,
          mustChangePassword: meProfile.mustChangePassword,
        })
      );
    }
  }, [meProfile, dispatch]);

  // Only ever taken from the authoritative response, never from the persisted slice.
  // Falling back to the slice here would let a stale `false` carry an account that was
  // flagged `must_change_password` server-side straight into the panel.
  const mustChangePassword = meProfile?.mustChangePassword ?? false;

  useEffect(() => {
    // The probe overrides a stale persisted slice: an invalid/unauthorized session
    // always wins, regardless of what the fast path thinks it knows.
    if (sessionInvalid) {
      clearBackofficeSession();
      return;
    }
    // Not while a refetch is in flight — acting on an in-flight value is how the
    // post-rotation bounce loop starts.
    if (mustChangePassword && !isMeFetching) {
      router.replace("/backOffice/changePassword");
    }
  }, [sessionInvalid, mustChangePassword, isMeFetching, router]);

  if (sessionInvalid) {
    return <FullScreenLoader />;
  }

  // A probe that cannot be verified does NOT render the panel. `boAccessToken` is not
  // httpOnly and the edge gate in proxy.ts only checks that the cookie exists, so
  // rendering on an unverifiable probe would mean anyone who can set that cookie — or any
  // operator whose account was deactivated while the API is unreachable — gets the shell.
  // The backend guard still refuses the data, but the client gate has to agree with it.
  // An explicit, actionable error beats both a silent render and a permanent spinner.
  if (sessionUnverifiable) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center gap-4 bg-gray-50 px-6 text-center">
        <p className="text-sm font-medium text-gray-900">
          Could not verify your back-office session.
        </p>
        <p className="max-w-sm text-sm text-gray-600">
          {meStatus === 503
            ? "The back office is not configured. Contact an administrator."
            : "The service is unreachable. Check your connection and try again."}
        </p>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Retry
          </button>
          <button
            type="button"
            onClick={() => void clearBackofficeSession()}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            Sign out
          </button>
        </div>
      </div>
    );
  }

  // The probe must have resolved before any panel content renders. The persisted slice is
  // still useful — BackOfficeTopbar reads name/role from it, so there is no flash of empty
  // chrome — but it is never sufficient on its own to open the gate.
  if (!meProfile || isMeLoading || mustChangePassword) {
    return <FullScreenLoader />;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 py-10 md:py-16 lg:py-0">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block">
        <Suspense fallback={<div className="w-[250px]" />}>
          <OwnerSidebar />
        </Suspense>
      </div>

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Desktop Topbar */}
        <div className="hidden lg:block">
          <BackOfficeTopbar />
        </div>

        {/* Mobile top header */}
        <BackOfficeTopNavigation onMenuClick={() => setIsMobileSidebarOpen(true)} />

        {/* Mobile drawer */}
        <Suspense fallback={null}>
          <OwnerMobileSidebar
            isOpen={isMobileSidebarOpen}
            onClose={() => setIsMobileSidebarOpen(false)}
          />
        </Suspense>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 pt-20 lg:pt-6 pb-20 lg:pb-6">
          <Suspense fallback={<FullScreenLoader />}>{children}</Suspense>
        </main>

        {/* Mobile bottom nav */}
        <BackOfficeBottomNavigation />
      </div>
    </div>
  );
};

export default BackOfficeLayout;
