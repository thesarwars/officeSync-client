import member from "@/public/assets/dashboard-svg/TasksIcon/member1.png";
import project from "@/public/assets/dashboard-svg/ProjectsIcon/project-1.png";
import OnTrackSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/OnTrack";
import AtRiskSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/AtRisk";
import OffTrackSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/OffTrack";
import lead from "@/public/assets/dashboard-svg/TasksIcon/member1.png";
import team1 from "@/public/assets/dashboard-svg/team1.png";
import team2 from "@/public/assets/dashboard-svg/team2.png";
import team3 from "@/public/assets/dashboard-svg/team3.png";
import label1 from "@/public/assets/dashboard-svg/bug-label.png";
import label2 from "@/public/assets/dashboard-svg/feature-label.png";
import label3 from "@/public/assets/dashboard-svg/improve-label.png";

export const initialTaskStatuses = [
  { id: 1, name: "Brainstorm", color: "bg-purple-500", order: 1 },
  { id: 2, name: "To-do", color: "bg-lime-500", order: 2 },
  { id: 3, name: "In Progress", color: "bg-yellow-500", order: 3 },
  { id: 4, name: "In-check", color: "bg-fuchsia-500", order: 4 },
  { id: 5, name: "Done", color: "bg-green-500", order: 5 },
  { id: 6, name: "On-hold", color: "bg-red-500", order: 6 },
];

export const initialProjectStatuses = [
  { id: 1, name: "Brainstorm", color: "bg-purple-500", order: 1 },
  { id: 2, name: "To-do", color: "bg-lime-500", order: 2 },
  { id: 3, name: "In Progress", color: "bg-yellow-500", order: 3 },
  { id: 4, name: "In-check", color: "bg-fuchsia-500", order: 4 },
  { id: 5, name: "Done", color: "bg-green-500", order: 5 },
  { id: 6, name: "On-hold", color: "bg-red-500", order: 6 },
];

export const ProjectUpdateOptions = [
  { value: "on-track", component: OnTrackSVGComponent, label: "On Track" },
  { value: "at-risk", component: AtRiskSVGComponent, label: "At Risk" },
  { value: "off-track", component: OffTrackSVGComponent, label: "Off Track" },
];

export const priorityOptions = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
];

export const teamOptions = [
  { value: "team1", label: "TEAM 1", icon: team1 },
  { value: "team2", label: "TEAM 2", icon: team2 },
  { value: "team3", label: "TEAM 3", icon: team3 },
];


export const leadOptions = [
  { id: 1, name: "John Doe", avatar: lead },
  { id: 2, name: "Jane Smith", avatar: lead },
  { id: 3, name: "Mike Johnson", avatar: lead },
];

export const memberOptions = [
  { id: 1, name: "Skylar Vaccaro", avatar: member },
  { id: 2, name: "Jane Smith", avatar: member },
  { id: 3, name: "Mike Johnson", avatar: member },
];

export const projectOptions = [
  { id: 1, name: "Project 1", avatar: project },
  { id: 2, name: "Project 2", avatar: project },
  { id: 3, name: "Project 3", avatar: project },
];

export const labelOptions = [
  { value: "bug", label: "Bug", icon: label1 },
  { value: "feature", label: "Feature", icon: label2 },
  { value: "improvement", label: "Improvement", icon: label3 },
];

export const mockTaskData = {
  id: 1,
  status: "Brainstorm",
  team: "team1",
  member: { id: 1, name: "Skylar Vaccaro", avatar: member },
  project: { id: 1, name: "Project 1", avatar: project },
  startDate: "2024-07-20",
  endDate: "2024-07-20",
  priority: "",
  label: "bug",
};
