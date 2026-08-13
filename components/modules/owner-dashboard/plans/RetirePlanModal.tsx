"use client";

import React, { useState } from "react";
import { createPortal } from "react-dom";
import { IoClose } from "react-icons/io5";
import { Loader2, TriangleAlert } from "lucide-react";
import type { BackOfficePlan } from "@/lib/api/backofficeApi";

interface RetirePlanModalProps {
  isOpen: boolean;
  plan: BackOfficePlan | null;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: (plan: BackOfficePlan) => void;
}

const CONFIRM_WORD = "CONFIRM";

/**
 * Confirm retiring a plan.
 *
 * Renamed from `DeletePlanModal`, and the copy changed with it, because the operation
 * changed: the backend soft-deletes and deactivates rather than dropping the row —
 * `subscriptions.plan_id` references it and historical billing records need the name to
 * stay resolvable. Telling an operator this "cannot be undone" and "permanently deletes"
 * would be wrong in both halves.
 *
 * The two conditions the backend refuses on — a protected code, and any live subscriber —
 * are stated here and block the button, so the confirmation is not a step towards a 409.
 */
const RetirePlanModal = ({
  isOpen,
  plan,
  isSubmitting,
  onClose,
  onConfirm,
}: RetirePlanModalProps) => {
  // The parent remounts this modal (via `key`) on each open, so a fresh empty input is
  // guaranteed without a reset effect.
  const [text, setText] = useState("");

  if (!isOpen || !plan || typeof document === "undefined") return null;

  const blocker = plan.protected
    ? "This plan is resolved by code by the product (signup default, checkout, or entitlements fallback) and cannot be retired."
    : plan.subscriberCount > 0
      ? `${plan.subscriberCount} workspace${plan.subscriberCount === 1 ? "" : "s"} still subscribe${plan.subscriberCount === 1 ? "s" : ""} to this plan. Move ${plan.subscriberCount === 1 ? "it" : "them"} to another plan first.`
      : null;

  const canRetire = !blocker && text.trim() === CONFIRM_WORD && !isSubmitting;

  const handleConfirm = () => {
    if (!canRetire) return;
    onConfirm(plan);
  };

  return createPortal(
    <div
      data-portal="true"
      className="fixed inset-0 z-100 flex items-center justify-center p-4"
    >
      <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl animate-in fade-in zoom-in duration-200">
        <div className="flex items-start justify-between gap-4 px-6 pt-5 pb-4">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
              <TriangleAlert className="h-5 w-5" />
            </span>
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-gray-950">Retire plan</h2>
              <p className="text-sm text-gray-500">
                It stops being offered to customers and disappears from the catalog.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="shrink-0 cursor-pointer rounded-full p-1 transition-colors hover:bg-gray-100"
            aria-label="Close"
          >
            <IoClose className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        <div className="px-6 pb-6">
          {blocker ? (
            <p className="rounded-lg bg-amber-50 px-3.5 py-3 text-sm text-amber-800">{blocker}</p>
          ) : (
            <>
              <p className="text-sm text-gray-600">
                <span className="font-semibold text-gray-900">{plan.name}</span> will be
                deactivated and hidden. The record is kept, so historical subscriptions and
                invoices still resolve its name — this is reversible by a developer, but not
                from this screen.
              </p>

              <p className="mt-4 text-sm text-gray-600">
                Type <span className="font-semibold text-gray-900">{CONFIRM_WORD}</span> to
                confirm.
              </p>
              <input
                autoFocus
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleConfirm()}
                placeholder={CONFIRM_WORD}
                className="mt-2 h-11 w-full rounded-lg border border-gray-200 px-3.5 text-sm text-gray-900 transition-colors placeholder:text-gray-400 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500"
              />
            </>
          )}

          <div className="mt-6 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="h-11 cursor-pointer rounded-lg border border-gray-200 px-5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
            >
              {blocker ? "Close" : "Cancel"}
            </button>
            {!blocker && (
              <button
                type="button"
                onClick={handleConfirm}
                disabled={!canRetire}
                className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg bg-red-600 px-5 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Retire plan
              </button>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default RetirePlanModal;
