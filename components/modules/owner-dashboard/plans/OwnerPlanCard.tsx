import React from "react";
import { CircleCheck, Pencil, Trash2 } from "lucide-react";
import {
  BillingCycle,
  Plan,
  PlanBadgeTone,
} from "@/components/modules/dashboard/settings/BillingAndPlans/types";
import { formatCurrency } from "@/components/modules/dashboard/settings/BillingAndPlans/utils";

interface OwnerPlanCardProps {
  plan: Plan;
  billingCycle: BillingCycle;
  onEdit: (plan: Plan) => void;
  onDelete: (plan: Plan) => void;
}

const BADGE_TONES: Record<PlanBadgeTone, string> = {
  free: "bg-amber-50 text-amber-600",
  pro: "bg-blue-50 text-blue-600",
  advance: "bg-green-50 text-green-600",
};

const OwnerPlanCard = ({
  plan,
  billingCycle,
  onEdit,
  onDelete,
}: OwnerPlanCardProps) => {
  const isCustom = plan.monthlyPrice === null;

  const price = isCustom
    ? "Custom"
    : formatCurrency(
        billingCycle === "monthly"
          ? (plan.monthlyPrice as number)
          : (plan.yearlyPrice as number),
      );
  const priceSuffix = billingCycle === "monthly" ? "/month" : "/year";

  return (
    <div className="relative flex flex-col h-full rounded-2xl p-6 bg-white text-gray-950 border border-gray-200 transition-shadow hover:shadow-md">
      {/* Header: name + badge */}
      <div className="flex items-start justify-between gap-2 pr-20">
        <h3 className="text-base font-semibold text-gray-950">{plan.name}</h3>
        <span
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide ${BADGE_TONES[plan.badgeTone]}`}
        >
          {plan.badge}
        </span>
      </div>

      {/* Edit / Delete actions */}
      <div className="absolute top-5 right-5 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onEdit(plan)}
          aria-label={`Edit ${plan.name}`}
          title="Edit plan"
          className="p-1.5 rounded-md border border-gray-200 text-gray-500 hover:bg-gray-100 hover:text-blue-600 transition-colors cursor-pointer"
        >
          <Pencil className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => onDelete(plan)}
          aria-label={`Delete ${plan.name}`}
          title="Delete plan"
          className="p-1.5 rounded-md border border-gray-200 text-gray-500 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Price */}
      <div className="mt-4 flex items-end gap-1">
        <span className="text-3xl font-bold leading-none text-gray-950">
          {price}
        </span>
        {!isCustom && (
          <span className="text-sm mb-0.5 text-gray-400">{priceSuffix}</span>
        )}
      </div>

      {/* Description */}
      <p className="mt-3 text-sm text-gray-500">{plan.description}</p>

      <div className="my-5 border-t border-gray-100" />

      {/* Features */}
      <ul className="space-y-3">
        {plan.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2.5">
            <CircleCheck size={18} className="mt-0.5 shrink-0 text-gray-400" />
            <span className="text-sm text-gray-500">{feature}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default OwnerPlanCard;
