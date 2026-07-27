"use client";

import React from "react";
import { createPortal } from "react-dom";
import { IoClose } from "react-icons/io5";
import type { BillingPlan } from "@/lib/api/billingApi";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { BillingCycle } from "./types";
import BillingCycleToggle from "./BillingCycleToggle";
import PlansSection from "./PlansSection";

interface UpgradePlanModalProps {
  isOpen: boolean;
  onClose: () => void;
  plans: BillingPlan[];
  plansLoading?: boolean;
  billingCycle: BillingCycle;
  onCycleChange: (cycle: BillingCycle) => void;
  currentPlanCode: string;
  onSelectPlan: (plan: BillingPlan) => void;
}

const UpgradePlanModal = ({
  isOpen,
  onClose,
  plans,
  plansLoading = false,
  billingCycle,
  onCycleChange,
  currentPlanCode,
  onSelectPlan,
}: UpgradePlanModalProps) => {
  if (!isOpen || typeof document === "undefined") return null;

  return createPortal(
    <div
      data-portal="true"
      className="fixed inset-0 z-100 flex items-center justify-center p-4"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/20 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-6xl max-h-[92vh] flex flex-col bg-white rounded-2xl border border-gray-200 shadow-xl overflow-hidden animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-5 sm:px-6 py-4 border-b border-gray-100 shrink-0">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-gray-950">
              Billing &amp; Subscription
            </h2>
            <p className="text-sm text-gray-500">
              Choose the plan that best fits your team.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-full transition-colors cursor-pointer shrink-0"
            aria-label="Close"
          >
            <IoClose className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {plansLoading ? (
            <div className="flex items-center justify-center h-40">
              <LoadingSpinner />
            </div>
          ) : (
            <>
              <div className="flex justify-center mb-6">
                <BillingCycleToggle value={billingCycle} onChange={onCycleChange} />
              </div>

              <div className="pt-3">
                <PlansSection
                  plans={plans}
                  billingCycle={billingCycle}
                  currentPlanCode={currentPlanCode}
                  onSelectPlan={onSelectPlan}
                />
              </div>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default UpgradePlanModal;
