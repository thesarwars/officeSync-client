import React from "react";
import { BillingCycle, Plan } from "./types";
import PlanCard from "./PlanCard";

interface PlansSectionProps {
  plans: Plan[];
  billingCycle: BillingCycle;
  currentPlanId: string;
  onSelectPlan: (plan: Plan) => void;
}

const PlansSection = ({
  plans,
  billingCycle,
  currentPlanId,
  onSelectPlan,
}: PlansSectionProps) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-start">
      {plans.map((plan) => (
        <PlanCard
          key={plan.id}
          plan={plan}
          billingCycle={billingCycle}
          currentPlanId={currentPlanId}
          onSelect={onSelectPlan}
        />
      ))}
    </div>
  );
};

export default PlansSection;
