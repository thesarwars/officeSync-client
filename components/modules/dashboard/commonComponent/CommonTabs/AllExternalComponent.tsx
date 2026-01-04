import React from "react";
import OfficeBagSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/OfficeBag";

interface AllExternalComponentProps {
  entityId: string;
  entityType: "project" | "task";
}

const AllExternalComponent: React.FC<AllExternalComponentProps> = ({}) => {
  return (
    <div className="text-center py-12 text-gray-500">
      <div className="flex justify-center mb-4">
        <OfficeBagSVGComponent />
      </div>
      <p>No external activities to display</p>
    </div>
  );
};

export default AllExternalComponent;
