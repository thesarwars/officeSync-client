import AuthCard from "@/components/modules/auth/AuthCard";
import React from "react";

const SignupPage = () => {
  return (
    <AuthCard
      buttonText="Sign up with Outlook"
      linkText="Sign In"
      linkHref="/login"
      linkLabel="Already have an account?"
    />
  );
};

export default SignupPage;
