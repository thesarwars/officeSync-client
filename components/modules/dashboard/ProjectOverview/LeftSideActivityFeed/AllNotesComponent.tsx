import React from "react";
import NoteSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Note";

const AllNotesComponent = () => {
  return (
    <div className="text-center py-12 text-gray-500">
      <div className="flex justify-center mb-4">
        <NoteSVGComponent />
      </div>
      <p>No notes to display</p>
    </div>
  );
};

export default AllNotesComponent;
