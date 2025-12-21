import { createTeam } from "@/services/onboardingServices";
import CreateTeamPage from "@/components/modules/onboarding/CreateTeamPage";

const TeamPage = () => {
  return <CreateTeamPage createTeamAction={createTeam} currentStep={1} />;
};

export default TeamPage;
