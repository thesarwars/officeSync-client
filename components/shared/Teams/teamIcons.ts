import {
  LuBriefcase,
  LuCode,
  LuDatabase,
  LuFigma,
  LuFolderGit2,
  LuGlobe,
  LuLayoutTemplate,
  LuMegaphone,
  LuPalette,
  LuServer,
  LuSettings,
  LuShield,
  LuSmartphone,
  LuTerminal,
  LuUsers,
  LuWrench,
} from "react-icons/lu";

export const TEAM_ICONS = [
  { name: "Briefcase", component: LuBriefcase },
  { name: "Code", component: LuCode },
  { name: "Database", component: LuDatabase },
  { name: "Design", component: LuFigma },
  { name: "Git", component: LuFolderGit2 },
  { name: "Web", component: LuGlobe },
  { name: "Layout", component: LuLayoutTemplate },
  { name: "Marketing", component: LuMegaphone },
  { name: "Art", component: LuPalette },
  { name: "Server", component: LuServer },
  { name: "Settings", component: LuSettings },
  { name: "Security", component: LuShield },
  { name: "Mobile", component: LuSmartphone },
  { name: "Terminal", component: LuTerminal },
  { name: "Users", component: LuUsers },
  { name: "Tools", component: LuWrench },
];

export const getTeamIcon = (name: string) => {
  return TEAM_ICONS.find((icon) => icon.name === name)?.component || null;
};
