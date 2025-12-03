"use client";
import React, { useState } from "react";
import Image, { StaticImageData } from "next/image";
import { useRouter } from "next/navigation";

import CalenderDateSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/CalenderDate";
import LeadSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/Lead";
import MembersSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/Members";
import TeamsSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/Teams";
import { FaCaretDown } from "react-icons/fa6";
import { GoArrowDown } from "react-icons/go";

interface Project {
    icon: string | StaticImageData;
    name: string;
    team: string;
    priority: string;
    leads: number;
    members: number;
    endDate: string;
    created: string;
    progress: number;
    progressColor: string;
}

interface ProjectGroup {
    status: string;
    statusColor: string;
    statusBgColor: string;
    projects: Project[];
}

interface ProjectsTableProps {
    data: ProjectGroup[];
}

const ProjectsTable: React.FC<ProjectsTableProps> = ({ data }) => {
    const router = useRouter();
    const [expandedGroups, setExpandedGroups] = useState<string[]>(
        data.map((group) => group.status)
    );

    const handleProjectClick = (projectName: string, index: number) => {
        // Navigate to project page with a simple ID (you can make this dynamic later)
        router.push(`/project/${index + 1}`);
    };

    const toggleGroup = (status: string) => {
        if (expandedGroups.includes(status)) {
            setExpandedGroups(expandedGroups.filter((s) => s !== status));
        } else {
            setExpandedGroups([...expandedGroups, status]);
        }
    };

    return (
        <div className="w-full ">
            {/* Table Header */}
            <div className="grid grid-cols-[2.5fr_1.2fr_1fr_0.8fr_0.8fr_1fr_1fr_1fr] gap-4 px-6 py-4 border-b border-gray-200">
                <div className="flex items-center gap-1 text-sm font-medium text-gray-950 pl-6">
                    Name
                    <GoArrowDown className="w-4 h-4" />
                </div>
                <div className="text-sm font-medium text-gray-950">Team</div>
                <div className="text-sm font-medium text-gray-950">Priority</div>
                <div className="text-sm font-medium text-gray-950">Leads</div>
                <div className="text-sm font-medium text-gray-950">Members</div>
                <div className="text-sm font-medium text-gray-950">End Date</div>
                <div className="text-sm font-medium text-gray-950">Created</div>
                <div className="text-sm font-medium text-gray-950">Status</div>
            </div>

            {/* Table Body */}
            {data.map((group) => (
                <div key={group.status}>
                    {/* Group Header */}
                    <button
                        onClick={() => toggleGroup(group.status)}
                        className={`w-full px-6 py-2 flex items-center gap-2 border-b border-gray-200 ${group.statusBgColor} hover:opacity-80 transition-all text-left`}
                    >
                        <FaCaretDown
                            className={`w-4 h-4 text-gray-500 transition-transform ${expandedGroups.includes(group.status) ? "" : "-rotate-90"
                                }`}
                        />
                        <div className={`w-3 h-3 rounded-full ${group.statusColor}`}></div>
                        <span className="text-sm font-medium text-gray-950">
                            {group.status}
                        </span>
                    </button>

                    {/* Project Rows */}
                    {expandedGroups.includes(group.status) &&
                        group.projects.map((project, index) => (
                            <div
                                key={index}
                                onClick={() => handleProjectClick(project.name, index)}
                                className={`grid grid-cols-[2.5fr_1.2fr_1fr_0.8fr_0.8fr_1fr_1fr_1fr] gap-4 px-6 py-3 border-b border-gray-200 hover:bg-gray-50 transition-colors items-center cursor-pointer ${index % 2 === 1 ? "bg-black/5" : ""
                                    }`}
                            >
                                {/* Name Column */}
                                <div className="flex items-center gap-2 pl-6">
                                    <Image
                                        src={project.icon}
                                        alt={project.name}
                                        width={20}
                                        height={20}
                                        className="rounded"
                                    />
                                    <span className="text-sm text-gray-950">{project.name}</span>
                                </div>

                                {/* Team Column */}
                                <div className="flex items-center gap-2">
                                    <TeamsSVGComponent />
                                    <span className="text-sm text-gray-950">{project.team}</span>
                                </div>

                                {/* Priority Column */}
                                <div className="text-sm text-gray-950">{project.priority}</div>

                                {/* Leads Column */}
                                <div className="flex items-start ">
                                    <LeadSVGComponent />
                                </div>

                                {/* Members Column */}
                                <div className="flex items-start">
                                    <MembersSVGComponent />
                                </div>

                                {/* End Date Column */}
                                <div className="flex items-center gap-2">
                                    <CalenderDateSVGComponent />
                                    <span className="text-sm text-gray-950">
                                        {project.endDate}
                                    </span>
                                </div>

                                {/* Created Column */}
                                <div className="text-sm text-gray-950">{project.created}</div>

                                {/* Status Column */}
                                <div className="flex items-center gap-2">
                                    <div
                                        className={`w-4 h-4 rounded-full ${project.progressColor}`}
                                    ></div>
                                    <span className="text-sm text-gray-950">
                                        {project.progress}%
                                    </span>
                                </div>
                            </div>
                        ))}
                </div>
            ))}
        </div>
    );
};

export default ProjectsTable;
