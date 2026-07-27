import React from "react";
import type { BillingPlan } from "@/lib/api/billingApi";
import { BillingCycle } from "./types";
import PlanCard from "./PlanCard";

interface PlansSectionProps {
  plans: BillingPlan[];
  billingCycle: BillingCycle;
  currentPlanCode: string;
  onSelectPlan: (plan: BillingPlan) => void;
}

// Fixed display order low→high with the custom/negotiated tier last, regardless
// of the order the API returns (it sorts by price, which ties Free and
// Enterprise at $0). Unknown codes fall to the end.
const PLAN_ORDER: Record<string, number> = { free: 0, pro: 1, business: 2, enterprise: 3 };
const rankOf = (code: string) => PLAN_ORDER[code] ?? 99;

const PlansSection = ({
  plans,
  billingCycle,
  currentPlanCode,
  onSelectPlan,
}: PlansSectionProps) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
      {/* Only render plans that carry a limits set — an unconfigured plan
          can't drive a card (and the endpoint already filters these out) —
          in the fixed free→pro→business→enterprise order. */}
      {[...plans]
        .filter((plan) => plan.limits)
        .sort((a, b) => rankOf(a.code) - rankOf(b.code))
        .map((plan) => (
        <PlanCard
          key={plan.code}
          plan={plan}
          billingCycle={billingCycle}
          currentPlanCode={currentPlanCode}
          onSelect={onSelectPlan}
        />
      ))}
    </div>
  );
};

export default PlansSection;
