import AuthCard from "@/components/modules/auth/AuthCard";
import React from "react";

const LoginPage = () => {
  return (
    <AuthCard
      buttonText="Sign in with Outlook"
      linkText="Sign Up"
      linkHref="/signup"
      linkLabel="Don't have an account?"
    />
  );
};

export default LoginPage;
