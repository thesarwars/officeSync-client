import BackOfficeLayout from "@/components/modules/owner-dashboard/layout/BackOfficeLayout";

export default function BackOfficePanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <BackOfficeLayout>{children}</BackOfficeLayout>;
}
