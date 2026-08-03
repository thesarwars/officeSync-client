import { Suspense } from "react";

import BackOfficeSignInCard from "@/components/modules/owner-dashboard/auth/BackOfficeSignInCard";

// BackOfficeSignInCard reads `redirectTo` via useSearchParams, so it must be wrapped in
// a Suspense boundary — mirrors app/(secure)/settings/profile/page.tsx.
const SignInFallback = () => (
  <div className="min-h-screen flex items-center justify-center bg-white">
    <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
  </div>
);

export default function BackOfficeSignInPage() {
  return (
    <Suspense fallback={<SignInFallback />}>
      <BackOfficeSignInCard />
    </Suspense>
  );
}
