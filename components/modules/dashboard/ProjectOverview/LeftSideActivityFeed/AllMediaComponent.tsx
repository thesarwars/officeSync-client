import React from "react";
import MessageSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Message";

const AllMediaComponent = () => {
  return (
    <div className="text-center py-12 text-gray-500">
      <div className="flex justify-center mb-4">
        <MessageSVGComponent />
      </div>
      <p>No media to display</p>
    </div>
  );
};

export default AllMediaComponent;
