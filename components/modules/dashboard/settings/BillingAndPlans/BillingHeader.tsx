import React from "react";

const BillingHeader = () => {
  return (
    <div className="space-y-1">
      <h1 className="text-[20px] font-semibold text-gray-950">
        Billing &amp; Subscription
      </h1>
      {/* No max-width: the cap here was 36rem, and this sentence needs about 47rem
          at `text-sm`, so it wrapped to two lines on every screen regardless of how
          much room the page had. One short line does not need a measure limit. */}
      <p className="text-sm text-gray-500">
        Keep track of your subscription details, update your billing information, and control your
        account&apos;s payment.
      </p>
    </div>
  );
};

export default BillingHeader;
