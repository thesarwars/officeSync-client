import React from "react";
import EventCalendarSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/EventCalendar";

interface AllMeetingsComponentProps {
  entityId: string;
  entityType: "project" | "task";
}

const AllMeetingsComponent: React.FC<AllMeetingsComponentProps> = ({}) => {
  return (
    <div className="text-center py-12 text-gray-500">
      <div className="flex justify-center mb-4">
        <EventCalendarSVGComponent />
      </div>
      <p>No meetings to display</p>
    </div>
  );
};

export default AllMeetingsComponent;
