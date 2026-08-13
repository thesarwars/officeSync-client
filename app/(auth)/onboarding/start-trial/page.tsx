import { startTrial } from "@/services/onboardingServices";
import WelcomePage from "@/components/modules/onboarding/WelcomePage";

/**
 * The final onboarding step. The directory name — and the `/onboarding/start-trial`
 * URL it produces — is kept because `proxy.ts`'s onboarding gate, `constant.ts`'s
 * `onboardingRoutes`, and `getOnboardingRedirectPath` all match on that exact path.
 * No trial is started: the endpoint provisions the workspace on the Free plan.
 */
const FinishOnboardingPage = () => {
  return <WelcomePage completeOnboarding={startTrial} />;
};

export default FinishOnboardingPage;
