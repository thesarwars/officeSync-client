import { inviteMembers } from "@/services/onboardingServices";
import InviteTeamPage from "@/components/modules/onboarding/InviteTeamPage";

const InvitePage = () => {
  return <InviteTeamPage inviteMembersAction={inviteMembers} currentStep={2} />;
};

export default InvitePage;
