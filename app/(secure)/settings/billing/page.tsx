import React from "react";
import MobileBackButton from "@/components/modules/dashboard/settings/MobileBackButton";
import BillingAndPlans from "@/components/modules/dashboard/settings/BillingAndPlans";

const BillingPage = () => {
  return (
    <>
      <MobileBackButton title="Billing & Plans" />
      <BillingAndPlans />
    </>
  );
};

export default BillingPage;
