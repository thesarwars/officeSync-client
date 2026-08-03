/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import { useRequestGuestLinkMutation } from "@/lib/api/guestAuthApi";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

/**
 * Guest sign-in (STORY-014): request a passwordless magic link by email.
 * The confirmation is deliberately neutral so it never reveals whether the
 * email belongs to a guest (no user enumeration).
 */
const GuestSignInPage = () => {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [requestGuestLink, { isLoading }] = useRequestGuestLinkMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    try {
      await requestGuestLink({ email: email.trim() }).unwrap();
    } catch (err: any) {
      // A guest link request should not surface backend detail; only a hard
      // network/validation failure is worth showing.
      if (err?.status === 400) {
        toast.error("Please enter a valid email address.");
        return;
      }
    }
    setSent(true);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 px-4">
      <div className="w-full max-w-sm bg-white rounded-2xl border border-gray-200 shadow-sm p-8">
        <h1 className="text-xl font-semibold text-gray-900">Guest sign-in</h1>
        <p className="mt-1 text-sm text-gray-500">
          Enter your email and we&apos;ll send you a secure sign-in link.
        </p>

        {sent ? (
          <div className="mt-6 rounded-lg bg-green-50 border border-green-100 p-4 text-sm text-green-700">
            If an account exists for <span className="font-medium">{email}</span>, a
            sign-in link is on its way. The link expires in 15 minutes.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full h-11 px-3 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-11 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {isLoading ? <LoadingSpinner className="w-4 h-4" /> : "Send sign-in link"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default GuestSignInPage;
