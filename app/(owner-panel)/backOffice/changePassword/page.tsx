import BackOfficeChangePasswordCard from "@/components/modules/owner-dashboard/auth/BackOfficeChangePasswordCard";

// Outside the (panel) route group — no gated shell (sidebar/topbar) — but still
// requires a staff session cookie. proxy.ts's `/backOffice/*` rule enforces that
// ahead of this page ever rendering.
export default function BackOfficeChangePasswordPage() {
  return <BackOfficeChangePasswordCard />;
}
