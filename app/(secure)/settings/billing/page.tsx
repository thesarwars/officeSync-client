import React from "react";
import { BsThreeDotsVertical } from "react-icons/bs";
import MobileBackButton from "@/components/modules/dashboard/settings/MobileBackButton";

const BillingPage = () => {
  return (
    <>
      <MobileBackButton title="Billing & Plans" />
      <div className="flex flex-col p-4 lg:p-6 gap-6 lg:pt-11">
        {/* Current Plan Section */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <h1 className="hidden lg:block text-[20px] font-medium text-gray-950">Current Plan</h1>
          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button className="w-full sm:w-[125px] h-10 px-2.5 py-3.5 bg-blue-600 hover:bg-blue-700 rounded-lg text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors">
              <span>Upgrade Plan</span>
            </button>
            <button
              type="button"
              className="p-1 hover:bg-gray-200 rounded transition-colors cursor-pointer"
              aria-label="More options"
            >
              <BsThreeDotsVertical className="w-4 h-4 text-gray-500" />
            </button>
          </div>
        </div>

        {/* Plan Details Cards - Responsive Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div className="w-full h-16 bg-gray-50 rounded-lg p-5 flex items-center justify-between">
            <p className="text-sm text-gray-500">Plan Name:</p>
            <p className="text-[16px] font-medium text-gray-950">Free Plan</p>
          </div>
          <div className="w-full h-16 bg-gray-50 rounded-lg p-5 flex items-center justify-between">
            <p className="text-sm text-gray-500">Payment:</p>
            <p className="text-[16px] font-medium text-gray-950">$0.00</p>
          </div>
          <div className="w-full sm:col-span-2 lg:col-span-1 h-16 bg-gray-50 rounded-lg p-5 flex items-center justify-between">
            <p className="text-sm text-gray-500">Renews on:</p>
            <p className="text-[16px] font-medium text-gray-950">13 Aug 2025</p>
          </div>
        </div>

        {/* Billing History Section */}
        <h1 className="text-[20px] font-medium text-gray-950">Billing History</h1>

        {/* Table Container with Horizontal Scroll */}
        <div className="w-full overflow-x-auto">
          <div className="min-w-[600px]">
            {/* Table Header */}
            <div className="w-full h-12 grid grid-cols-[224px_222px_169px_1fr] border-b border-gray-200">
              <div className="h-12 px-4 flex items-center text-sm font-medium text-gray-950 border-r border-gray-200">
                Invoice
              </div>
              <div className="h-12 px-4 flex items-center text-sm font-medium text-gray-950 border-r border-gray-200">
                Billing Date
              </div>
              <div className="h-12 px-4 flex items-center text-sm font-medium text-gray-950 border-r border-gray-200">
                Status
              </div>
              <div className="h-12 px-4 flex items-center text-sm font-medium text-gray-950">
                Amount
              </div>
            </div>

            {/* No Results Found State */}
            <div className="w-full h-48 flex items-center justify-center border-b border-gray-200">
              <p className="text-sm text-gray-500">No Results Found</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default BillingPage;
