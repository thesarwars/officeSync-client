import React from "react";
import { CircleCheck } from "lucide-react";
import { BillingCycle, Plan, PlanBadgeTone } from "./types";
import { formatCurrency } from "./utils";

interface PlanCardProps {
  plan: Plan;
  billingCycle: BillingCycle;
  currentPlanId: string;
  onSelect: (plan: Plan) => void;
}

const BADGE_TONES: Record<PlanBadgeTone, string> = {
  free: "bg-amber-50 text-amber-600",
  pro: "bg-blue-600 text-white",
  advance: "bg-green-50 text-green-600",
};

const PlanCard = ({
  plan,
  billingCycle,
  currentPlanId,
  onSelect,
}: PlanCardProps) => {
  const highlighted = plan.highlighted;
  const isCurrent = plan.id === currentPlanId;
  const isCustom = plan.monthlyPrice === null;

  const price = isCustom
    ? "Custom"
    : formatCurrency(
        billingCycle === "monthly"
          ? (plan.monthlyPrice as number)
          : (plan.yearlyPrice as number),
      );
  const priceSuffix = billingCycle === "monthly" ? "/month" : "/year";

  const buttonLabel = isCurrent ? "Current Plan" : plan.cta;
  const buttonClasses = isCurrent
    ? highlighted
      ? "bg-white/15 text-white cursor-default"
      : "bg-gray-100 text-gray-400 cursor-default"
    : highlighted
      ? "bg-white text-gray-950 hover:bg-gray-100"
      : "bg-gray-900 text-white hover:bg-gray-800";

  return (
    <div
      className={`relative flex flex-col rounded-2xl p-6 transition-shadow ${
        highlighted
          ? "bg-gray-950 text-white shadow-xl lg:-mt-2 lg:mb-2"
          : "bg-white text-gray-950 border border-gray-200"
      } ${
        isCurrent
          ? "ring-2 ring-blue-600 ring-offset-2 ring-offset-white"
          : ""
      }`}
    >
      {/* Current plan ribbon */}
      {isCurrent && (
        <span className="absolute -top-2.5 left-6 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-600 text-white text-[10px] font-semibold uppercase tracking-wide shadow-sm">
          <CircleCheck size={12} />
          Current plan
        </span>
      )}

      {/* Header: name + badge */}
      <div className="flex items-center justify-between gap-2">
        <h3
          className={`text-base font-semibold ${
            highlighted ? "text-white" : "text-gray-950"
          }`}
        >
          {plan.name}
        </h3>
        <span
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide ${
            BADGE_TONES[plan.badgeTone]
          }`}
        >
          {plan.badge}
        </span>
      </div>

      {/* Price */}
      <div className="mt-4 flex items-end gap-1">
        <span
          className={`text-3xl font-bold leading-none ${
            highlighted ? "text-white" : "text-gray-950"
          }`}
        >
          {price}
        </span>
        <span className="text-sm mb-0.5 text-gray-400">{priceSuffix}</span>
      </div>

      {/* CTA */}
      <button
        type="button"
        disabled={isCurrent}
        onClick={() => !isCurrent && onSelect(plan)}
        className={`mt-5 h-11 w-full rounded-lg text-sm font-medium transition-colors ${buttonClasses}`}
      >
        {buttonLabel}
      </button>

      {/* Features */}
      <ul className="mt-6 space-y-3">
        {plan.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2.5">
            <CircleCheck
              size={18}
              className={`mt-0.5 shrink-0 ${
                highlighted ? "text-white/70" : "text-gray-400"
              }`}
            />
            <span
              className={`text-sm ${
                highlighted ? "text-gray-300" : "text-gray-500"
              }`}
            >
              {feature}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default PlanCard;
