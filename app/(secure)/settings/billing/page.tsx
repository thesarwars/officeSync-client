import React from "react";
import MobileBackButton from "@/components/modules/dashboard/settings/MobileBackButton";
import BillingAndPlans from "@/components/modules/dashboard/settings/BillingAndPlans";
import BillingHeader from "@/components/modules/dashboard/settings/BillingAndPlans/BillingHeader";
import CheckoutReturn from "@/components/modules/dashboard/settings/BillingAndPlans/CheckoutReturn";
import UsageSection from "@/components/modules/dashboard/settings/BillingAndPlans/UsageSection";

const BillingPage = () => {
  return (
    <>
      {/* Stripe sends customers back here with ?checkout=success|cancel. */}
      <CheckoutReturn />
      <MobileBackButton title="Billing & Plans" />
      {/* The page title leads, then the plan itself, then the receipts. It used to
          sit between the plan panel and the invoice list, titling only the half
          below it. */}
      <div className="px-4 lg:px-6 pt-6 space-y-6">
        <BillingHeader />
        {/* Real plan + usage from the billing endpoints (EPIC-03), with the EPIC-07
            change / cancel / resume / portal controls. */}
        <UsageSection />
      </div>
      <BillingAndPlans />
    </>
  );
};

export default BillingPage;
