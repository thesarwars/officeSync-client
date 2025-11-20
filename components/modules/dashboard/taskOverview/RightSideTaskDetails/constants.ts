import member from "@/public/assets/dashboard-svg/TasksIcon/member1.png";
import project from "@/public/assets/dashboard-svg/ProjectsIcon/project-1.png";

export const initialTaskStatuses = [
  { id: 1, name: "Brainstorm", color: "bg-purple-500", order: 1 },
  { id: 2, name: "To-do", color: "bg-lime-500", order: 2 },
  { id: 3, name: "In Progress", color: "bg-yellow-500", order: 3 },
  { id: 4, name: "In-check", color: "bg-fuchsia-500", order: 4 },
  { id: 5, name: "Done", color: "bg-green-500", order: 5 },
  { id: 6, name: "On-hold", color: "bg-red-500", order: 6 },
];

export const priorityOptions = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
];

export const teamOptions = [
  { value: "team1", label: "TEM1" },
  { value: "team2", label: "TEM2" },
  { value: "team3", label: "TEM3" },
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
  { value: "bug", label: "Bug" },
  { value: "feature", label: "Feature" },
  { value: "improvement", label: "Improvement" },
];

export const mockTaskData = {
  id: 1,
  status: "brainstorm",
  team: "team1",
  member: { id: 1, name: "Skylar Vaccaro", avatar: member },
  project: { id: 1, name: "Project 1", avatar: project },
  startDate: "2024-07-20",
  endDate: "2024-07-20",
  priority: "",
  label: "bug",
};
