import AuthCard from "@/components/modules/auth/AuthCard";


const SignupPage = () => {
  return (
    <AuthCard
      buttonText="Sign up with Outlook"
      linkText="Sign In"
      linkHref="/login"
      linkLabel="Already have an account?"
      action="signup"
    />
  );
};

export default SignupPage;
