import React from "react";

import { IoMdArrowForward } from "react-icons/io";
import CalenderDateSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/CalenderDate";

import project from "@/public/assets/dashboard-svg/ProjectsIcon/project-1.png";
import member from "@/public/assets/dashboard-svg/TasksIcon/member1.png";
import OfficeBagSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/OfficeBag";
import Image from "next/image";
import LabelSVGComponent from "@/public/assets/dashboard-svg/TasksIcon/Label";

const TaskDetailsComponent = () => {
  return (
    <div className="px-4 pb-4 space-y-4">
      {/* Grid Layout for aligned fields */}
      <div className="grid grid-cols-[120px_1fr] gap-y-4 gap-x-4">
        {/* Status */}
        <span className="text-sm text-gray-600">Status</span>
        <span className=" py-1  text-sm font-medium flex items-center gap-2 w-fit">
          <span className="w-3 h-3 bg-purple-600 rounded-full"></span>
          Brainstorm
        </span>

        {/* Teams */}
        <span className="text-sm text-gray-600">Teams</span>
        <span className=" py-1  text-sm flex items-center gap-2 w-fit">
          <OfficeBagSVGComponent color="#2563eb" />
          TEM1
        </span>

        <span className="text-sm text-gray-600">Members</span>
        <button className="flex items-center gap-1  text-sm hover:underline w-fit">
          <Image src={member} alt="" width={22} height={22} />
          Skylar Vaccaro
        </button>
        <span className="text-sm text-gray-600">Project</span>
        <button className="flex items-center gap-1  text-sm hover:underline w-fit">
          <Image src={project} alt="" width={22} height={22} />
          Project 1
        </button>

        {/* Dates */}
        <span className="text-sm text-gray-600">Dates</span>
        <div className="flex items-center gap-2 text-sm">
          <CalenderDateSVGComponent color="#747475" />
          <span>Jul 20</span>
          <IoMdArrowForward />
          <div className="text-blue-600">
            <CalenderDateSVGComponent color="#2563eb" />
          </div>
          <span>Jul 20</span>
        </div>

        {/* Priority */}
        <span className="text-sm text-gray-600">Priority</span>
        <span className="text-sm text-gray-900">---</span>

        {/* Label */}
        <span className="text-sm text-gray-600">Lead</span>
        <button className="flex items-center gap-1 text-sm hover:underline w-fit">
          <LabelSVGComponent color="#2563eb" />
          Bug
        </button>
      </div>
    </div>
  );
};

export default TaskDetailsComponent;
