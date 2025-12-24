 

/**
 * Onboarding status structure returned from the API
 */
interface OnboardingStatus {
  completed: boolean;
  steps: {
    tenantSetup: boolean;
    teamCreated: boolean;
    invitesSent: boolean;
    trialStarted: boolean;
  };
}

/**
 * Determines the appropriate redirect path based on onboarding status.
 * Returns the next incomplete step in the onboarding flow.

 */
export const getOnboardingRedirectPath = (status: OnboardingStatus): string => {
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
