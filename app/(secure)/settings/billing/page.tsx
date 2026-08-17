import React from "react";
import MobileBackButton from "@/components/modules/dashboard/settings/MobileBackButton";
import BillingAndPlans from "@/components/modules/dashboard/settings/BillingAndPlans";
import CheckoutReturn from "@/components/modules/dashboard/settings/BillingAndPlans/CheckoutReturn";
import UsageSection from "@/components/modules/dashboard/settings/BillingAndPlans/UsageSection";

const BillingPage = () => {
  return (
    <>
      {/* Stripe sends customers back here with ?checkout=success|cancel. */}
      <CheckoutReturn />
      <MobileBackButton title="Billing & Plans" />
      <div className="px-4 lg:px-6 pt-6">
        {/* Real plan + usage from the billing endpoints (EPIC-03). The invoice /
            payment history below is wired to Stripe in EPIC-04. */}
        <UsageSection />
      </div>
      <BillingAndPlans />
    </>
  );
};

export default BillingPage;
