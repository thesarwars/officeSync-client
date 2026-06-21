"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { FaAngleRight } from "react-icons/fa6";
import OverviewSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Overview";
import TaskSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Task";
import project1 from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/project-1.png";
import LeftSideActivityFeed from "@/components/modules/dashboard/ProjectOverview/LeftSideActivityFeed/LeftSideProjectActivityFeed";
import RightSideProjectDetails from "@/components/modules/dashboard/ProjectOverview/RightSideProjectDetails/RightSideProjectDetails";
import RightSideProjectDetailsSidebar from "@/components/modules/dashboard/ProjectOverview/RightSideProjectDetails/RightSideProjectDetailsSidebar";
import SideBarTogglingSVGComponent from "@/public/assets/dashboard-svg/SideBarToggling";
import { useGetProjectByIdQuery } from "@/lib/api/projectsApi";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { getLibraryIcon } from "@/components/shared/Icons/libraryIcons";
import { useProjectSubscription } from "@/hooks/useProjectSubscription";
import { useRole } from "@/hooks/useRole";
import { LuUserPlus } from "react-icons/lu";
import ProjectInviteGuestModal from "@/components/modules/dashboard/ProjectOverview/ProjectInviteGuestModal";

const ProjectOverviewPage = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isInviteGuestOpen, setIsInviteGuestOpen] = useState(false);
  const { isOwner } = useRole();
  const params = useParams();
  const id = params?.id;

  const handleInviteGuest = (email: string) => {
    // TODO: wire to the invite-guest API once available.
    console.log({ email, role: "guest", projectId: id });
  };

  const { data: project, isLoading, error } = useGetProjectByIdQuery(id as string, {
    skip: !id,
  });

  // Subscribe to real-time project updates
  useProjectSubscription(id as string);

  const ProjectIcon = React.useMemo(() => {
    if (!project?.icon) return null;
    return getLibraryIcon(project?.icon);
  }, [project]);

  if (isLoading) return <LoadingSpinner />;
  if (error) return <div className="p-4 text-red-500">Error loading project details</div>;
  if (!project) return null;

  return (
    <div className="bg-gray-50 px-4 sm:px-6 pt-24 md:pt-6 lg:pt-0 flex flex-col h-[calc(100vh-80px)]">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center justify-between pb-5">
        <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto scrollbar-hide">
          <Link href="/projects/list" className="text-gray-500 font-medium hover:text-blue-600 transition-colorss flex items-center gap-1 sm:gap-2 whitespace-nowrap text-xs sm:text-sm md:text-base">
            Projects <FaAngleRight className="text-xs sm:text-sm" />
          </Link>
          <div className="flex text-gray-950 items-center gap-1 font-medium whitespace-nowrap text-xs sm:text-sm md:text-base">
            {ProjectIcon ? (
                React.createElement(ProjectIcon, { className: "w-3 h-3 sm:w-4 sm:h-4 text-gray-950" })
            ) : (
                <Image src={project1} alt="Project icon" width={14} height={14} className="sm:w-4 sm:h-4" /> 
            )}
            <p>{project?.name}</p>
          </div>
          <div className="flex text-gray-950 bg-gray-100 rounded-lg px-1.5 sm:px-2 py-0.5 sm:py-1 items-center gap-1 whitespace-nowrap text-xs sm:text-sm md:text-base">
            <OverviewSVGComponent className="w-3 h-3 sm:w-4 sm:h-4" />
            <p>Overview</p>
          </div>
          {/* Tasks div */}
          <Link href={`/tasks/list?projectId=${project?.id}`} className="flex text-gray-950 border rounded-lg border-gray-200 px-1.5 sm:px-2 py-0.5 sm:py-1 items-center gap-1 whitespace-nowrap text-xs sm:text-sm md:text-base hover:bg-gray-50 transition-colors">
            <TaskSVGComponent className="w-3 h-3 sm:w-4 sm:h-4" />
            <p>Tasks</p>
          </Link>
        </div>

        <div className="flex items-center gap-2 ml-2 shrink-0">
          {/* Invite Guest - Owner only */}
          {isOwner && (
            <button
              onClick={() => setIsInviteGuestOpen(true)}
              className="h-9 px-3 sm:px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-medium flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <LuUserPlus className="w-4 h-4" />
              <span className="hidden sm:inline">Invite Guest</span>
            </button>
          )}

          {/* Sidebar Toggle Button - Visible only on md and sm screens */}
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="md:block lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors shrink-0"
            aria-label="Toggle project details"
          >
            <SideBarTogglingSVGComponent color="#09090B" />
          </button>
        </div>
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 overflow-hidden ">
        {/* Left Side - Activity Feed with horizontal scroll */}
        <div className="lg:col-span-7 overflow-x-auto overflow-y-auto">
          <div className="min-w-[320px] h-full">
            <LeftSideActivityFeed />
          </div>
        </div>

        {/* Right Side - Project Details (Hidden on md and sm, visible on lg+) */}
        <div className="hidden lg:block lg:col-span-5 h-full overflow-hidden">
          <RightSideProjectDetails project={project} />
        </div>
      </div>

      {/* Mobile/Tablet Sidebar */}
      <RightSideProjectDetailsSidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        project={project}
      />

      {/* Invite Guest Modal — keyed so it resets on each open */}
      {isOwner && (
        <ProjectInviteGuestModal
          key={isInviteGuestOpen ? "invite-open" : "invite-closed"}
          isOpen={isInviteGuestOpen}
          onClose={() => setIsInviteGuestOpen(false)}
          projectName={project?.name}
          onInvite={handleInviteGuest}
        />
      )}
    </div>
  );
};

export default ProjectOverviewPage;
