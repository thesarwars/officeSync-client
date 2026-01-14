import { useAppSelector } from "@/lib/hook";

export const useRole = () => {
  const user = useAppSelector((state) => state.user.user);
  
  const role = user?.role;
  const isAdmin = role === "admin";
  const isOwner = role === "owner";
  const isMember = role === "member";
  const isAdminOrOwner = isAdmin || isOwner;

  return {
    user,
    role,
    isAdmin,
    isOwner,
    isMember,
    isAdminOrOwner,
  };
};
