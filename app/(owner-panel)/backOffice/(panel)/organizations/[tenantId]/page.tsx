// Placeholder so the row links on /backOffice/subscriptions and /backOffice/users resolve
// today instead of 404ing. `tenantId` is deliberately not read here — the detail read, its
// invoice history and its activity timeline all land with STORY-035.
export default function OrganizationDetailPage() {
  return (
    <div className="max-w-7xl mx-auto w-full flex flex-col items-center justify-center text-center rounded-2xl border border-dashed border-gray-200 bg-white py-20 px-6">
      <h1 className="text-xl font-semibold text-gray-900">Organization</h1>
      <p className="mt-2 max-w-md text-sm text-gray-500">
        This screen ships with STORY-035. The organization billing detail API it
        will read is already live on the backend.
      </p>
    </div>
  );
}
