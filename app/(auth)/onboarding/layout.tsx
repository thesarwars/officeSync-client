
import React from "react";

const OnboardingLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-white">
      {children}
    </div>
  );
};

export default OnboardingLayout;
