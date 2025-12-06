import MemberComponent from "@/components/modules/dashboard/settings/Members/MemberComponent";
import React from "react";

const MembersPage = () => {
  return (
    <div className="lg:px-6 px-0 lg:pt-0 pt-4">
      <div className="bg-white rounded-lg w-full h-screen">
        <MemberComponent />
      </div>
    </div>
  );
};

export default MembersPage;
