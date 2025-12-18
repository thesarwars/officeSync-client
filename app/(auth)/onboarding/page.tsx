import { setupTenant } from "@/services/onboardingServices";
import CompanyInfoPage from "@/components/modules/onboarding/CompanyInfoPage";

const OnboardingPage = () => {
  return <CompanyInfoPage setupTenantAction={setupTenant} currentStep={0} />;
};

export default OnboardingPage;
