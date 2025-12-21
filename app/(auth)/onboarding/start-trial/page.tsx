import { startTrial } from "@/services/onboardingServices";
import WelcomePage from "@/components/modules/onboarding/WelcomePage";

const StartTrialPage = () => {
  return <WelcomePage startTrialAction={startTrial} />;
};

export default StartTrialPage;
