"use client";
import ProjectsTable from "../shared/ProjectsTable";
import project1 from "@/public/assets/dashboard-svg/ProjectsIcon/project-1.png";
import project2 from "@/public/assets/dashboard-svg/ProjectsIcon/project-2.png";
import project3 from "@/public/assets/dashboard-svg/ProjectsIcon/project-3.png";

const demoProjectsData = [
  {
    status: "Brainstorm",
    statusColor: "bg-purple-500",
    statusBgColor: "bg-purple-50",
    projects: [
      {
        icon: project1,
        name: "Project name 1",
        team: "TEM1",
        priority: "---",
        leads: 0,
        members: 0,
        endDate: "Jun 25",
        created: "Jun 25",
        progress: 13,
        progressColor: "bg-purple-500",
      },
    ],
  },
  {
    status: "To-do",
    statusColor: "bg-green-500",
    statusBgColor: "bg-green-50",
    projects: [
      {
        icon: project2,
        name: "Project name 2",
        team: "TEM1",
        priority: "---",
        leads: 0,
        members: 0,
        endDate: "Jun 25",
        created: "Jun 25",
        progress: 13,
        progressColor: "bg-green-500",
      },
    ],
  },
  {
    status: "On-hold",
    statusColor: "bg-red-500",
    statusBgColor: "bg-red-50",
    projects: [
      {
        icon: project3,
        name: "Project name 3",
        team: "TEM1",
        priority: "---",
        leads: 0,
        members: 0,
        endDate: "Jun 25",
        created: "Jun 25",
        progress: 13,
        progressColor: "bg-red-500",
      },
    ],
  },
];

const ProjectListTable = () => {
  // In the future, fetch data from API here
  // const { data, isLoading } = useGetAllProjects();

  return <ProjectsTable data={demoProjectsData} />;
};

export default ProjectListTable;
