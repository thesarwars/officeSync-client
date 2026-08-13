"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import {
  useCreateBackOfficePlanMutation,
  useGetBackOfficePlansQuery,
  useRetireBackOfficePlanMutation,
  useUpdateBackOfficePlanMutation,
} from "@/lib/api/backofficeApi";
import type {
  BackOfficeCreatePlanRequest,
  BackOfficePlan,
  BackOfficeUpdatePlanRequest,
} from "@/lib/api/backofficeApi";
import { useBackofficePermissions } from "@/hooks/useBackofficePermissions";
import { BillingCycle } from "@/components/modules/dashboard/settings/BillingAndPlans/types";
import BillingCycleToggle from "@/components/modules/dashboard/settings/BillingAndPlans/BillingCycleToggle";
import { BACK_OFFICE_STALE_SECONDS } from "../shared/queryFreshness";
import QueryErrorState from "../shared/QueryErrorState";
import OwnerPlanCard from "./OwnerPlanCard";
import PlanFormModal from "./PlanFormModal";
import RetirePlanModal from "./RetirePlanModal";

/** Shape the back-office base query rejects with — `{ status, data }`, mirroring FetchBaseQueryError. */
interface BackofficeMutationError {
  status?: number;
  data?: { message?: string };
}

/**
 * Surface the backend's own message where there is one.
 *
 * This endpoint's 409s carry the only explanation an operator can act on — which plan code
 * is taken, how many subscribers are blocking a retire — so replacing them with generic copy
 * would throw away the useful half of the response.
 */
const errorMessage = (error: unknown, fallback: string): string => {
  const err = error as BackofficeMutationError | undefined;
  return err?.data?.message || fallback;
};

/**
 * The plan catalog, editable.
 *
 * Backed by `GET /back-office/plans` — every column, including the inactive plans the
 * customer catalog hides and the subscriber count each one carries. It replaces a screen
 * that held its plans in `useState`, seeded from the customer app's mock data: "Create"
 * pushed onto an array, "Delete" spliced it out, and a refresh restored everything.
 *
 * Writes need `plans.manage` (finance / super_admin). Roles without it still see the
 * catalog — the controls are simply absent rather than present-and-failing.
 */
const PlansPageContent = () => {
  const { canManagePlans } = useBackofficePermissions();
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("monthly");

  const {
    data: plans,
    isLoading,
    isError,
    refetch,
  } = useGetBackOfficePlansQuery(undefined, {
    refetchOnMountOrArgChange: BACK_OFFICE_STALE_SECONDS,
  });

  const [createPlan, { isLoading: isCreating }] = useCreateBackOfficePlanMutation();
  const [updatePlan, { isLoading: isUpdating }] = useUpdateBackOfficePlanMutation();
  const [retirePlan, { isLoading: isRetiring }] = useRetireBackOfficePlanMutation();

  const [formState, setFormState] = useState<{
    open: boolean;
    mode: "create" | "edit";
    plan: BackOfficePlan | null;
  }>({ open: false, mode: "create", plan: null });

  const [retireState, setRetireState] = useState<{
    open: boolean;
    plan: BackOfficePlan | null;
  }>({ open: false, plan: null });

  const openCreate = () => setFormState({ open: true, mode: "create", plan: null });
  const openEdit = (plan: BackOfficePlan) => setFormState({ open: true, mode: "edit", plan });
  const closeForm = () => setFormState((prev) => ({ ...prev, open: false }));

  const openRetire = (plan: BackOfficePlan) => setRetireState({ open: true, plan });
  const closeRetire = () => setRetireState((prev) => ({ ...prev, open: false }));

  const handleSubmit = async (
    values: BackOfficeCreatePlanRequest | BackOfficeUpdatePlanRequest,
  ) => {
    try {
      if (formState.mode === "edit" && formState.plan) {
        const updated = await updatePlan({
          id: formState.plan.id,
          body: values as BackOfficeUpdatePlanRequest,
        }).unwrap();
        toast.success(`${updated.name} updated`);
      } else {
        const created = await createPlan(values as BackOfficeCreatePlanRequest).unwrap();
        toast.success(
          created.stripeLinked
            ? `${created.name} created`
            : `${created.name} created — link it to Stripe before customers can buy it`,
        );
      }
      // Only on success: a failed save must leave the form open with the operator's input
      // intact, or they retype the whole plan to find out what the 409 said.
      closeForm();
    } catch (error) {
      toast.error(errorMessage(error, "Could not save the plan. Please try again."));
    }
  };

  const handleRetire = async (plan: BackOfficePlan) => {
    try {
      await retirePlan(plan.id).unwrap();
      toast.success(`${plan.name} retired`);
      closeRetire();
    } catch (error) {
      toast.error(errorMessage(error, "Could not retire the plan. Please try again."));
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Plans</h1>
          <p className="mt-1 text-sm text-gray-500">
            The live subscription catalog. Editing a plan&apos;s limits changes what every
            workspace on it is entitled to.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <BillingCycleToggle value={billingCycle} onChange={setBillingCycle} />
          {canManagePlans && (
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white transition-colors hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" />
              <span className="whitespace-nowrap">Create new plan</span>
            </button>
          )}
        </div>
      </div>

      {/* A failed read never falls through to the empty state: "no plans" is a claim about
          the platform, and an operator would act on it. */}
      {isError ? (
        <div className="rounded-2xl border border-gray-200 bg-white">
          <QueryErrorState
            title="Could not load the plan catalog"
            description="The request failed. This says nothing about what plans exist — retry before drawing any conclusion."
            onRetry={() => void refetch()}
          />
        </div>
      ) : isLoading ? (
        <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-72 animate-pulse rounded-2xl border border-gray-200 bg-gray-50"
            />
          ))}
        </div>
      ) : !plans || plans.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-white px-6 py-20 text-center">
          <p className="text-sm text-gray-500">No plans in the catalog.</p>
          {canManagePlans && (
            <button
              type="button"
              onClick={openCreate}
              className="mt-4 inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white transition-colors hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" />
              Create new plan
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan) => (
            <OwnerPlanCard
              key={plan.id}
              plan={plan}
              billingCycle={billingCycle}
              canManage={canManagePlans}
              onEdit={openEdit}
              onRetire={openRetire}
            />
          ))}
        </div>
      )}

      {/* Keyed so each open mounts a fresh instance with seeded state */}
      <PlanFormModal
        key={`form-${formState.mode}-${formState.plan?.id ?? "new"}-${formState.open}`}
        isOpen={formState.open}
        mode={formState.mode}
        initialPlan={formState.plan}
        isSubmitting={isCreating || isUpdating}
        onClose={closeForm}
        onSubmit={(values) => void handleSubmit(values)}
      />
      <RetirePlanModal
        key={`retire-${retireState.plan?.id ?? "none"}-${retireState.open}`}
        isOpen={retireState.open}
        plan={retireState.plan}
        isSubmitting={isRetiring}
        onClose={closeRetire}
        onConfirm={(plan) => void handleRetire(plan)}
      />
    </div>
  );
};

export default PlansPageContent;
