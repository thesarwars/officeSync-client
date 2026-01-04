import InviteMembersPage from "@/components/modules/onboarding/InviteMembersPage";
import { inviteMembers } from "@/services/onboardingServices";


const InvitePage = () => {
  return <InviteMembersPage inviteMembersAction={inviteMembers} currentStep={2} />;
};

export default InvitePage;
