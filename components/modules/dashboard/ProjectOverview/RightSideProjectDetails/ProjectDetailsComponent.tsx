import React from "react";
import Image from "next/image";
import RightSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Right";
import CalenderDateSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/CalenderDate";
import LeadSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/Lead";
import MembersSVGComponent from "@/public/assets/dashboard-svg/Members";
import OfficeBagSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/OfficeBag";
import project1 from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/project-1.png";

const ProjectDetailsComponent = () => {
  return (
    <div className="px-4 pb-4 space-y-4">
      {/* Project Name */}
      <div className="flex items-start gap-3">
        <div className="w-12 h-12 flex items-center justify-center border border-gray-200 rounded-lg p-2">
          <Image src={project1} alt="" width={22} height={22} />
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900">Nest UXUI</h3>
          <p className="text-sm text-gray-500">Add a short Summary</p>
        </div>
      </div>

      {/* Grid Layout for aligned fields */}
      <div className="grid grid-cols-[120px_1fr] gap-y-4 gap-x-4">
        {/* Status */}
        <span className="text-sm text-gray-600">Status</span>
        <span className=" py-1  text-sm font-medium flex items-center gap-2 w-fit">
          <span className="w-3 h-3 bg-purple-600 rounded-full"></span>
          Brainstorm
        </span>

        {/* Priority */}
        <span className="text-sm text-gray-600">Priority</span>
        <span className="text-sm text-gray-900">---</span>

        {/* Lead */}
        <span className="text-sm text-gray-600">Lead</span>
        <button className="flex items-center gap-1 text-sm hover:underline w-fit">
          <LeadSVGComponent color="#2563eb" />
          Add Leads
        </button>

        {/* Members */}
        <span className="text-sm text-gray-600">Members</span>
        <button className="flex items-center gap-1  text-sm hover:underline w-fit">
          <MembersSVGComponent color="#2563eb" />
          Add Members
        </button>

        {/* Dates */}
        <span className="text-sm text-gray-600">Dates</span>
        <div className="flex items-center gap-2 text-sm">
          <CalenderDateSVGComponent />
          <span>Jul 20</span>
          <RightSVGComponent />
          <div className="text-blue-600">
            <CalenderDateSVGComponent color="#2563eb" />
          </div>
          <span>Jul 20</span>
        </div>

        {/* Budgets */}
        <span className="text-sm text-gray-600">Budgets</span>
        <button className="text-sm text-gray-500 hover:text-gray-700 w-fit">
          Add Budgets
        </button>

        {/* Teams */}
        <span className="text-sm text-gray-600">Teams</span>
        <span className=" py-1  text-sm flex items-center gap-2 w-fit">
          <OfficeBagSVGComponent color="#2563eb" />
          TEM1
        </span>

        {/* Description */}
        <span className="text-sm text-gray-600">Description</span>
        <button className="text-sm text-gray-500 hover:text-gray-700 w-fit">
          Add Description
        </button>
      </div>
    </div>
  );
};

export default ProjectDetailsComponent;
