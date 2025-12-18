import AuthCard from "@/components/modules/auth/AuthCard";


const LoginPage = () => {
  return (
    <AuthCard
      buttonText="Sign in with Outlook"
      linkText="Sign Up"
      linkHref="/signup"
      linkLabel="Don't have an account?"
      action="login"
    />
  );
};

export default LoginPage;
