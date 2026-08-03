import OrganizationDetailPageContent from "@/components/modules/owner-dashboard/organizations/OrganizationDetailPageContent";

interface OrganizationDetailPageProps {
  params: Promise<{ tenantId: string }>;
}

// A thin delegator, like every other back-office route: the screen itself is a client
// component so it can hold the three reads and their paging state. `tenantId` is handed down
// rather than read with `useParams` so the content component takes a plain, typed `string` —
// it is validated as a UUID there before any request is made.
export default async function OrganizationDetailPage({
  params,
}: OrganizationDetailPageProps) {
  const { tenantId } = await params;

  return <OrganizationDetailPageContent tenantId={tenantId} />;
}
