"use client";

import React, { useState } from "react";
import { createPortal } from "react-dom";
import { IoClose } from "react-icons/io5";
import { Plus, Trash2 } from "lucide-react";
import {
  Plan,
  PlanBadgeTone,
} from "@/components/modules/dashboard/settings/BillingAndPlans/types";

export interface PlanFormValues {
  name: string;
  badge: string;
  badgeTone: PlanBadgeTone;
  monthlyPrice: number | null;
  yearlyPrice: number | null;
  description: string;
  features: string[];
  cta: string;
}

interface PlanFormModalProps {
  isOpen: boolean;
  mode: "create" | "edit";
  initialPlan?: Plan | null;
  onClose: () => void;
  onSubmit: (values: PlanFormValues) => void;
}

const BADGE_TONE_OPTIONS: { value: PlanBadgeTone; label: string }[] = [
  { value: "free", label: "Free (amber)" },
  { value: "pro", label: "Pro (blue)" },
  { value: "advance", label: "Advance (green)" },
];

const EMPTY_FORM: PlanFormValues = {
  name: "",
  badge: "",
  badgeTone: "free",
  monthlyPrice: 0,
  yearlyPrice: 0,
  description: "",
  features: [""],
  cta: "Choose Plan",
};

const seedFromPlan = (plan: Plan): PlanFormValues => ({
  name: plan.name,
  badge: plan.badge,
  badgeTone: plan.badgeTone,
  monthlyPrice: plan.monthlyPrice,
  yearlyPrice: plan.yearlyPrice,
  description: plan.description,
  features: plan.features.length ? [...plan.features] : [""],
  cta: plan.cta,
});

const labelClass = "block text-sm font-medium text-gray-700 mb-1.5";
const inputClass =
  "w-full h-11 px-3.5 rounded-lg border border-gray-200 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors disabled:bg-gray-50 disabled:text-gray-400";

const PlanFormModal = ({
  isOpen,
  mode,
  initialPlan,
  onClose,
  onSubmit,
}: PlanFormModalProps) => {
  // The parent remounts this modal (via `key`) on each open, so initializing
  // state from props here is enough — no reset effect needed.
  const [values, setValues] = useState<PlanFormValues>(() =>
    mode === "edit" && initialPlan ? seedFromPlan(initialPlan) : EMPTY_FORM,
  );
  const [isCustom, setIsCustom] = useState(
    () => mode === "edit" && initialPlan?.monthlyPrice === null,
  );
  const [error, setError] = useState<string | null>(null);

  if (!isOpen || typeof document === "undefined") return null;

  const updateFeature = (index: number, value: string) => {
    setValues((prev) => ({
      ...prev,
      features: prev.features.map((f, i) => (i === index ? value : f)),
    }));
  };

  const addFeature = () =>
    setValues((prev) => ({ ...prev, features: [...prev.features, ""] }));

  const removeFeature = (index: number) =>
    setValues((prev) => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index),
    }));

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const cleanedFeatures = values.features
      .map((f) => f.trim())
      .filter(Boolean);

    if (!values.name.trim()) {
      setError("Plan name is required.");
      return;
    }
    if (!values.badge.trim()) {
      setError("Badge label is required.");
      return;
    }
    if (cleanedFeatures.length === 0) {
      setError("Add at least one feature.");
      return;
    }

    onSubmit({
      ...values,
      name: values.name.trim(),
      badge: values.badge.trim().toUpperCase(),
      description: values.description.trim(),
      monthlyPrice: isCustom ? null : Number(values.monthlyPrice) || 0,
      yearlyPrice: isCustom ? null : Number(values.yearlyPrice) || 0,
      features: cleanedFeatures,
      cta: isCustom ? "Contact Us" : values.cta.trim() || "Choose Plan",
    });
  };

  return createPortal(
    <div
      data-portal="true"
      className="fixed inset-0 z-100 flex items-center justify-center p-4"
    >
      <div
        className="absolute inset-0 bg-black/20 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative w-full max-w-lg max-h-[92vh] flex flex-col bg-white rounded-2xl border border-gray-200 shadow-xl overflow-hidden animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-5 sm:px-6 py-4 border-b border-gray-100 shrink-0">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-gray-950">
              {mode === "edit" ? "Edit Plan" : "Create New Plan"}
            </h2>
            <p className="text-sm text-gray-500">
              {mode === "edit"
                ? "Update the details of this subscription plan."
                : "Add a new subscription plan to your offering."}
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
        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-5 sm:p-6 flex flex-col gap-4"
        >
          <div>
            <label className={labelClass}>Plan Name</label>
            <input
              className={inputClass}
              placeholder="e.g. Growth Plan"
              value={values.name}
              onChange={(e) =>
                setValues((p) => ({ ...p, name: e.target.value }))
              }
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Badge</label>
              <input
                className={inputClass}
                placeholder="e.g. PRO"
                value={values.badge}
                onChange={(e) =>
                  setValues((p) => ({ ...p, badge: e.target.value }))
                }
              />
            </div>
            <div>
              <label className={labelClass}>Badge Color</label>
              <select
                className={`${inputClass} cursor-pointer`}
                value={values.badgeTone}
                onChange={(e) =>
                  setValues((p) => ({
                    ...p,
                    badgeTone: e.target.value as PlanBadgeTone,
                  }))
                }
              >
                {BADGE_TONE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Custom pricing toggle */}
          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isCustom}
              onChange={(e) => setIsCustom(e.target.checked)}
              className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
            />
            <span className="text-sm text-gray-700">
              Custom pricing (contact sales)
            </span>
          </label>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Monthly Price ($)</label>
              <input
                type="number"
                min={0}
                className={inputClass}
                placeholder="0"
                disabled={isCustom}
                value={isCustom ? "" : (values.monthlyPrice ?? 0)}
                onChange={(e) =>
                  setValues((p) => ({
                    ...p,
                    monthlyPrice: Number(e.target.value),
                  }))
                }
              />
            </div>
            <div>
              <label className={labelClass}>Yearly Price ($)</label>
              <input
                type="number"
                min={0}
                className={inputClass}
                placeholder="0"
                disabled={isCustom}
                value={isCustom ? "" : (values.yearlyPrice ?? 0)}
                onChange={(e) =>
                  setValues((p) => ({
                    ...p,
                    yearlyPrice: Number(e.target.value),
                  }))
                }
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Description</label>
            <textarea
              className={`${inputClass} h-auto py-2.5 resize-none`}
              rows={2}
              placeholder="Short summary of who this plan is for."
              value={values.description}
              onChange={(e) =>
                setValues((p) => ({ ...p, description: e.target.value }))
              }
            />
          </div>

          {/* Features */}
          <div>
            <label className={labelClass}>Features</label>
            <div className="flex flex-col gap-2">
              {values.features.map((feature, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input
                    className={inputClass}
                    placeholder={`Feature ${index + 1}`}
                    value={feature}
                    onChange={(e) => updateFeature(index, e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => removeFeature(index)}
                    disabled={values.features.length === 1}
                    aria-label="Remove feature"
                    className="p-2.5 rounded-lg border border-gray-200 text-gray-400 hover:bg-red-50 hover:text-red-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={addFeature}
              className="mt-2.5 inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add feature
            </button>
          </div>

          {error && (
            <p className="text-sm text-red-500" role="alert">
              {error}
            </p>
          )}

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-11 px-5 rounded-lg text-sm font-medium text-gray-700 border border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-11 px-5 rounded-lg text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 transition-colors cursor-pointer"
            >
              {mode === "edit" ? "Save Changes" : "Create Plan"}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
};

export default PlanFormModal;
