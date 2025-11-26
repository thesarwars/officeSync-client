import OnTrackSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/OnTrack";
import AtRiskSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/AtRisk";
import OffTrackSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/OffTrack";
import member from "@/public/assets/dashboard-svg/TasksIcon/member1.png";
import lead from "@/public/assets/dashboard-svg/TasksIcon/member1.png";

export const statusOptions = [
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
  { value: "team1", label: "TEM1" },
  { value: "team2", label: "TEM2" },
  { value: "team3", label: "TEM3" },
];

export const leadOptions = [
  { id: 1, name: "John Doe", avatar: lead },
  { id: 2, name: "Jane Smith", avatar: lead },
  { id: 3, name: "Mike Johnson", avatar: lead },
];

export const memberOptions = [
  { id: 1, name: "Alice Brown", avatar: member },
  { id: 2, name: "Bob Wilson", avatar: member },
  { id: 3, name: "Carol Davis", avatar: member },
];

export const mockProjectData = {
  id: 1,
  name: "Nest UXUI",
  shortDescription: "",
  status: "on-track",
  priority: "",
  lead: null,
  members: [],
  startDate: null,
  endDate: null,
  budget: "",
  team: "",
  description: "",
};
