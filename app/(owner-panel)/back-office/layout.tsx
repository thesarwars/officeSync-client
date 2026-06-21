import OwnerLayout from "@/components/modules/owner-dashboard/layout/OwnerLayout";

export default function BackOfficeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <OwnerLayout>{children}</OwnerLayout>;
}
