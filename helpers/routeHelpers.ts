/* eslint-disable @typescript-eslint/no-explicit-any */


export const getOnboardingRedirectPath = (status: any): string => {
  if (status.completed) {
    return "/";
  }

  const steps = status.steps;

  if (!steps.tenantSetup) {
    return "/onboarding";
  }

  if (!steps.teamCreated) {
    return "/onboarding/team";
  }

  if (!steps.invitesSent) {
    return "/onboarding/invite";
  }

  if (!steps.trialStarted) {
    return "/onboarding/start-trial";
  }

  return "/onboarding"; // Default fallback
};
