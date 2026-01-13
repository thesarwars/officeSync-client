"use client";
import React from "react";
import OnTrackSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/OnTrack";
import AtRiskSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/AtRisk";
import OffTrackSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/OffTrack";

interface ProjectStatusIconProps {
  icon: string;
  className?: string;
  color?: string;
}

const ProjectStatusIcon: React.FC<ProjectStatusIconProps> = ({ icon, className, color }) => {
  switch (icon) {
    case "on-track":
      return <OnTrackSVGComponent className={className} color={color} />;
    case "at-risk":
      return <AtRiskSVGComponent className={className} color={color} />;
    case "off-track":
      return <OffTrackSVGComponent className={className} color={color} />;
    default:
      return <AtRiskSVGComponent className={className} color={color} />;
  }
};

export default ProjectStatusIcon;
