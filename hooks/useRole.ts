import { useAppSelector } from "@/lib/hook";

export const useRole = () => {
  const user = useAppSelector((state) => state.user.user);
  
  const role = user?.role;
  const isAdmin = role === "admin";
  const isOwner = role === "owner";
  const isMember = role === "member";
  // Guests (EPIC-02) are read-only and see only their scoped projects/tasks.
  const isGuest = role === "guest";
  const isAdminOrOwner = isAdmin || isOwner;
  // Convenience for gating write affordances; the backend guard is the real enforcement.
  const canWrite = !isGuest;

  return {
    user,
    role,
    isAdmin,
    isOwner,
    isMember,
    isGuest,
    isAdminOrOwner,
    canWrite,
  };
};
