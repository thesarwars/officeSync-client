"use client";

import React, { useState } from "react";
import { createPortal } from "react-dom";
import { IoClose } from "react-icons/io5";
import { Loader2, TriangleAlert } from "lucide-react";
import type {
  BackOfficePlan,
  BackOfficePlanLimits,
  BackOfficeCreatePlanRequest,
  BackOfficeUpdatePlanRequest,
} from "@/lib/api/backofficeApi";

const BYTES_PER_GB = 1024 * 1024 * 1024;

/**
 * Form state. Deliberately all strings for the numeric inputs.
 *
 * A controlled `<input type="number">` bound to a number cannot represent "the operator
 * cleared the field": `Number("")` is 0, so a half-typed price reads as free. Keeping the
 * raw string and converting once on submit means empty stays empty — which is what maps to
 * `null`, i.e. unlimited, for every cap below.
 */
interface PlanFormState {
  name: string;
  code: string;
  monthlyPrice: string;
  yearlyPrice: string;
  discountPercent: string;
  currency: string;
  interval: "month" | "year";
  active: boolean;
  maxUsers: string;
  maxProjects: string;
  maxTasks: string;
  maxGuestsTotal: string;
  maxGuestsPerProject: string;
  storageGb: string;
  historyDays: string;
  ganttEnabled: boolean;
  advancedSearch: boolean;
  followUpReminders: boolean;
  emailSignature: boolean;
  guestsEnabled: boolean;
}

interface PlanFormModalProps {
  isOpen: boolean;
  mode: "create" | "edit";
  initialPlan?: BackOfficePlan | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (
    values: BackOfficeCreatePlanRequest | BackOfficeUpdatePlanRequest,
  ) => void;
}

const EMPTY_FORM: PlanFormState = {
  name: "",
  code: "",
  monthlyPrice: "0",
  yearlyPrice: "",
  discountPercent: "",
  currency: "USD",
  interval: "month",
  active: true,
  maxUsers: "",
  maxProjects: "",
  maxTasks: "",
  maxGuestsTotal: "",
  maxGuestsPerProject: "",
  storageGb: "",
  historyDays: "",
  ganttEnabled: true,
  advancedSearch: false,
  followUpReminders: false,
  emailSignature: false,
  guestsEnabled: false,
};

/** Cents → a decimal string for the input. Prices are stored in cents, shown in units. */
const centsToInput = (cents: number | null): string =>
  cents === null ? "" : (cents / 100).toString();

/** Input → cents, rounded. `"12.5"` is $12.50, so 1250 — never 12.5 cents. */
const inputToCents = (value: string): number => Math.round(Number(value) * 100);

const numberOrNull = (value: string): number | null =>
  value.trim() === "" ? null : Number(value);

const seedFromPlan = (plan: BackOfficePlan): PlanFormState => ({
  name: plan.name,
  code: plan.code,
  monthlyPrice: centsToInput(plan.priceAmount),
  yearlyPrice: centsToInput(plan.priceAmountYearly),
  discountPercent: plan.discountPercent === null ? "" : String(plan.discountPercent),
  currency: plan.currency,
  interval: plan.interval,
  active: plan.active,
  maxUsers: plan.limits?.maxUsers === null || plan.limits === null ? "" : String(plan.limits.maxUsers),
  maxProjects: plan.limits?.maxProjects == null ? "" : String(plan.limits.maxProjects),
  maxTasks: plan.limits?.maxTasks == null ? "" : String(plan.limits.maxTasks),
  maxGuestsTotal: plan.limits?.maxGuestsTotal == null ? "" : String(plan.limits.maxGuestsTotal),
  maxGuestsPerProject:
    plan.limits?.maxGuestsPerProject == null ? "" : String(plan.limits.maxGuestsPerProject),
  storageGb:
    plan.limits?.storageBytes == null
      ? ""
      : String(Math.round(plan.limits.storageBytes / BYTES_PER_GB)),
  historyDays: plan.limits?.historyDays == null ? "" : String(plan.limits.historyDays),
  ganttEnabled: plan.limits?.ganttEnabled ?? true,
  advancedSearch: plan.limits?.advancedSearch ?? false,
  followUpReminders: plan.limits?.followUpReminders ?? false,
  emailSignature: plan.limits?.emailSignature ?? false,
  guestsEnabled: plan.limits?.guestsEnabled ?? false,
});

const labelClass = "block text-sm font-medium text-gray-700 mb-1.5";
const inputClass =
  "w-full h-11 px-3.5 rounded-lg border border-gray-200 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors disabled:bg-gray-50 disabled:text-gray-400";

const CAP_FIELDS: {
  key: keyof PlanFormState;
  label: string;
  hint: string;
}[] = [
  { key: "maxUsers", label: "Team members", hint: "Blank = unlimited" },
  { key: "maxProjects", label: "Projects", hint: "Blank = unlimited" },
  { key: "maxTasks", label: "Tasks", hint: "Blank = unlimited" },
  { key: "storageGb", label: "Storage (GB)", hint: "Blank = unlimited" },
  { key: "maxGuestsTotal", label: "Guests (total)", hint: "Blank = unlimited" },
  { key: "maxGuestsPerProject", label: "Guests per project", hint: "Blank = unlimited" },
  { key: "historyDays", label: "History (days)", hint: "Blank = unlimited" },
];

const FLAG_FIELDS: { key: keyof PlanFormState; label: string }[] = [
  { key: "ganttEnabled", label: "Gantt charts" },
  { key: "advancedSearch", label: "Advanced search" },
  { key: "followUpReminders", label: "Follow-up reminders" },
  { key: "emailSignature", label: "Email signature" },
  { key: "guestsEnabled", label: "Guest access" },
];

/**
 * Create/edit a plan against the real `plans` columns.
 *
 * This form used to collect marketing copy — badge text, a description, hand-typed feature
 * bullets, a CTA label — none of which existed in the database or reached a customer. The
 * customer plan card derives its badge from the plan `code` and its bullets from `limits`,
 * so those are what an operator has to be able to change, and they are what is here.
 *
 * Prices are entered in currency units and stored in cents. Caps are entered blank for
 * unlimited, matching how `null` reads everywhere else in the system.
 */
const PlanFormModal = ({
  isOpen,
  mode,
  initialPlan,
  isSubmitting,
  onClose,
  onSubmit,
}: PlanFormModalProps) => {
  // The parent remounts this modal (via `key`) on each open, so initializing state from
  // props here is enough — no reset effect needed.
  const [values, setValues] = useState<PlanFormState>(() =>
    mode === "edit" && initialPlan ? seedFromPlan(initialPlan) : EMPTY_FORM,
  );
  const [error, setError] = useState<string | null>(null);

  if (!isOpen || typeof document === "undefined") return null;

  const set = <K extends keyof PlanFormState>(key: K, value: PlanFormState[K]) =>
    setValues((prev) => ({ ...prev, [key]: value }));

  const buildLimits = (): BackOfficePlanLimits => ({
    maxUsers: numberOrNull(values.maxUsers),
    maxProjects: numberOrNull(values.maxProjects),
    maxTasks: numberOrNull(values.maxTasks),
    maxGuestsTotal: numberOrNull(values.maxGuestsTotal),
    maxGuestsPerProject: numberOrNull(values.maxGuestsPerProject),
    storageBytes:
      values.storageGb.trim() === "" ? null : Math.round(Number(values.storageGb) * BYTES_PER_GB),
    historyDays: numberOrNull(values.historyDays),
    ganttEnabled: values.ganttEnabled,
    advancedSearch: values.advancedSearch,
    followUpReminders: values.followUpReminders,
    emailSignature: values.emailSignature,
    guestsEnabled: values.guestsEnabled,
  });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!values.name.trim()) {
      setError("Plan name is required.");
      return;
    }
    if (mode === "create" && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(values.code)) {
      setError("Code must be lowercase letters, numbers and single hyphens (e.g. growth-plus).");
      return;
    }
    if (values.monthlyPrice.trim() === "" || Number.isNaN(Number(values.monthlyPrice))) {
      setError("Monthly price is required.");
      return;
    }
    // Every cap is a count; a fractional or negative one is not a value the backend accepts,
    // and finding that out through a 400 with a nested validation path is worse than saying it.
    const invalidCap = CAP_FIELDS.find(({ key }) => {
      const raw = String(values[key]).trim();
      if (raw === "") return false;
      const parsed = Number(raw);
      return Number.isNaN(parsed) || parsed < 0 || !Number.isInteger(parsed);
    });
    if (invalidCap) {
      setError(`${invalidCap.label} must be a whole number, or blank for unlimited.`);
      return;
    }

    const shared = {
      name: values.name.trim(),
      priceAmount: inputToCents(values.monthlyPrice),
      priceAmountYearly:
        values.yearlyPrice.trim() === "" ? null : inputToCents(values.yearlyPrice),
      discountPercent: numberOrNull(values.discountPercent),
      currency: values.currency.trim().toUpperCase(),
      interval: values.interval,
      limits: buildLimits(),
      active: values.active,
    };

    onSubmit(mode === "create" ? { ...shared, code: values.code.trim() } : shared);
  };

  const priceWarning = mode === "edit" && initialPlan?.stripeLinked;

  return createPortal(
    <div
      data-portal="true"
      className="fixed inset-0 z-100 flex items-center justify-center p-4"
    >
      <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" onClick={onClose} />

      <div className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-gray-100 px-5 py-4 sm:px-6">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-gray-950">
              {mode === "edit" ? `Edit ${initialPlan?.name ?? "plan"}` : "Create new plan"}
            </h2>
            <p className="text-sm text-gray-500">
              {mode === "edit"
                ? "Changes to limits apply immediately to every workspace on this plan."
                : "Prices are entered in currency units and stored in cents."}
            </p>
          </div>
          <button
            onClick={onClose}
            className="shrink-0 cursor-pointer rounded-full p-1 transition-colors hover:bg-gray-100"
            aria-label="Close"
          >
            <IoClose className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-5 overflow-y-auto p-5 sm:p-6">
          {/* Blast-radius warnings, above the fields that cause them. */}
          {mode === "edit" && (initialPlan?.subscriberCount ?? 0) > 0 && (
            <div className="flex items-start gap-2.5 rounded-lg bg-amber-50 px-3.5 py-3 text-sm text-amber-800">
              <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                <strong>{initialPlan?.subscriberCount}</strong> workspace
                {initialPlan?.subscriberCount === 1 ? " is" : "s are"} on this plan. Changing
                its limits re-entitles {initialPlan?.subscriberCount === 1 ? "it" : "them"} as
                soon as you save.
              </span>
            </div>
          )}
          {priceWarning && (
            <div className="flex items-start gap-2.5 rounded-lg bg-blue-50 px-3.5 py-3 text-sm text-blue-800">
              <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                This plan is linked to Stripe. Editing a price here changes what the catalog
                <em> displays</em>, not what customers are <em>charged</em> — update the Stripe
                price too, or the two will disagree.
              </span>
            </div>
          )}

          {/* Identity */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Plan name</label>
              <input
                className={inputClass}
                placeholder="e.g. Growth"
                value={values.name}
                onChange={(e) => set("name", e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>Code</label>
              <input
                className={`${inputClass} font-mono`}
                placeholder="e.g. growth"
                value={values.code}
                disabled={mode === "edit"}
                onChange={(e) => set("code", e.target.value)}
              />
              <p className="mt-1 text-xs text-gray-400">
                {mode === "edit"
                  ? "Immutable — the product resolves plans by code."
                  : "Lowercase, hyphenated. Cannot be changed later."}
              </p>
            </div>
          </div>

          {/* Pricing */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <label className={labelClass}>Monthly</label>
              <input
                type="number"
                min={0}
                step="0.01"
                className={inputClass}
                value={values.monthlyPrice}
                onChange={(e) => set("monthlyPrice", e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>Yearly</label>
              <input
                type="number"
                min={0}
                step="0.01"
                className={inputClass}
                placeholder="Not sold yearly"
                value={values.yearlyPrice}
                onChange={(e) => set("yearlyPrice", e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>Currency</label>
              <input
                className={`${inputClass} uppercase`}
                maxLength={3}
                value={values.currency}
                onChange={(e) => set("currency", e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>Discount %</label>
              <input
                type="number"
                min={0}
                max={100}
                className={inputClass}
                placeholder="None"
                value={values.discountPercent}
                onChange={(e) => set("discountPercent", e.target.value)}
              />
            </div>
          </div>

          {/* Caps */}
          <div>
            <div className="mb-2 flex items-baseline justify-between gap-3">
              <h3 className="text-sm font-semibold text-gray-900">Limits</h3>
              <p className="text-xs text-gray-400">Leave a field blank for unlimited</p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {CAP_FIELDS.map(({ key, label, hint }) => (
                <div key={key}>
                  <label className="mb-1 block text-xs font-medium text-gray-600">{label}</label>
                  <input
                    type="number"
                    min={0}
                    className={`${inputClass} h-10`}
                    placeholder="∞"
                    title={hint}
                    value={String(values[key])}
                    onChange={(e) => set(key, e.target.value as PlanFormState[typeof key])}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Feature flags */}
          <div>
            <h3 className="mb-2 text-sm font-semibold text-gray-900">Features</h3>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {FLAG_FIELDS.map(({ key, label }) => (
                <label
                  key={key}
                  className="flex cursor-pointer select-none items-center gap-2.5 rounded-lg border border-gray-200 px-3 py-2.5"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(values[key])}
                    onChange={(e) => set(key, e.target.checked as PlanFormState[typeof key])}
                    className="h-4 w-4 cursor-pointer rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">{label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Availability */}
          <label className="flex cursor-pointer select-none items-center gap-2.5">
            <input
              type="checkbox"
              checked={values.active}
              // Protected codes cannot be deactivated (the backend 409s); disabling here
              // states why rather than surfacing it as a failed save.
              disabled={mode === "edit" && Boolean(initialPlan?.protected)}
              onChange={(e) => set("active", e.target.checked)}
              className="h-4 w-4 cursor-pointer rounded border-gray-300 text-blue-600 focus:ring-blue-500 disabled:opacity-40"
            />
            <span className="text-sm text-gray-700">
              Offered to customers
              {mode === "edit" && initialPlan?.protected && (
                <span className="ml-1 text-xs text-gray-400">
                  (this plan is resolved by code and cannot be switched off)
                </span>
              )}
            </span>
          </label>

          {error && (
            <p className="text-sm text-red-500" role="alert">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="h-11 cursor-pointer rounded-lg border border-gray-200 px-5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {mode === "edit" ? "Save changes" : "Create plan"}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
};

export default PlanFormModal;
