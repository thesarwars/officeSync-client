"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import {
  BillingCycle,
  Plan,
} from "@/components/modules/dashboard/settings/BillingAndPlans/types";
import BillingCycleToggle from "@/components/modules/dashboard/settings/BillingAndPlans/BillingCycleToggle";
import { ownerPlans } from "../data/mockPlans";
import PreviewDataBadge from "../PreviewDataBadge";
import OwnerPlanCard from "./OwnerPlanCard";
import PlanFormModal, { PlanFormValues } from "./PlanFormModal";
import DeletePlanModal from "./DeletePlanModal";

/** Build a URL-safe, unique id from a plan name. */
const slugify = (name: string, taken: string[]): string => {
  const base =
    name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "plan";
  let id = base;
  let suffix = 2;
  while (taken.includes(id)) {
    id = `${base}-${suffix}`;
    suffix += 1;
  }
  return id;
};

const PlansPageContent = () => {
  const [plans, setPlans] = useState<Plan[]>(ownerPlans);
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("monthly");

  const [formState, setFormState] = useState<{
    open: boolean;
    mode: "create" | "edit";
    plan: Plan | null;
  }>({ open: false, mode: "create", plan: null });

  const [deleteState, setDeleteState] = useState<{
    open: boolean;
    plan: Plan | null;
  }>({ open: false, plan: null });

  const openCreate = () =>
    setFormState({ open: true, mode: "create", plan: null });

  const openEdit = (plan: Plan) =>
    setFormState({ open: true, mode: "edit", plan });

  const closeForm = () =>
    setFormState((prev) => ({ ...prev, open: false }));

  const openDelete = (plan: Plan) =>
    setDeleteState({ open: true, plan });

  const closeDelete = () =>
    setDeleteState((prev) => ({ ...prev, open: false }));

  const handleSubmit = (values: PlanFormValues) => {
    if (formState.mode === "edit" && formState.plan) {
      const targetId = formState.plan.id;
      setPlans((prev) =>
        prev.map((plan) =>
          plan.id === targetId ? { ...plan, ...values } : plan,
        ),
      );
      toast.success(`${values.name} updated`);
    } else {
      const id = slugify(
        values.name,
        plans.map((p) => p.id),
      );
      setPlans((prev) => [
        ...prev,
        { id, current: false, highlighted: false, ...values },
      ]);
      toast.success(`${values.name} created`);
    }
    closeForm();
  };

  const handleDelete = (plan: Plan) => {
    setPlans((prev) => prev.filter((p) => p.id !== plan.id));
    toast.success(`${plan.name} deleted`);
    closeDelete();
  };

  return (
    <div className="max-w-7xl mx-auto w-full">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-xl font-semibold text-gray-900">Plans</h1>
            <PreviewDataBadge />
          </div>
          <p className="mt-1 text-sm text-gray-500">
            Manage the subscription plans offered to your customers.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <BillingCycleToggle
            value={billingCycle}
            onChange={setBillingCycle}
          />
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-lg text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 transition-colors cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span className="whitespace-nowrap">Create New Plan</span>
          </button>
        </div>
      </div>

      {/* Plans grid */}
      {plans.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center rounded-2xl border border-dashed border-gray-200 bg-white py-20 px-6">
          <p className="text-sm text-gray-500">No plans yet.</p>
          <button
            type="button"
            onClick={openCreate}
            className="mt-4 inline-flex items-center gap-2 h-10 px-4 rounded-lg text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Create New Plan
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
          {plans.map((plan) => (
            <OwnerPlanCard
              key={plan.id}
              plan={plan}
              billingCycle={billingCycle}
              onEdit={openEdit}
              onDelete={openDelete}
            />
          ))}
        </div>
      )}

      {/* Modals — keyed so each open mounts a fresh instance with seeded state */}
      <PlanFormModal
        key={`form-${formState.mode}-${formState.plan?.id ?? "new"}-${formState.open}`}
        isOpen={formState.open}
        mode={formState.mode}
        initialPlan={formState.plan}
        onClose={closeForm}
        onSubmit={handleSubmit}
      />
      <DeletePlanModal
        key={`delete-${deleteState.plan?.id ?? "none"}-${deleteState.open}`}
        isOpen={deleteState.open}
        plan={deleteState.plan}
        onClose={closeDelete}
        onConfirm={handleDelete}
      />
    </div>
  );
};

export default PlansPageContent;
