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
  LuBug,
  LuListTodo,
  LuFileText,
  LuCalendar,
  LuCloud,
  LuRocket,
  LuTestTube,
  LuEye,
  LuChartNoAxesCombined ,
  LuSearch,
  LuTag,
} from "react-icons/lu";
import { MdNotificationImportant } from "react-icons/md";
import { FiEdit } from "react-icons/fi";



export const LABEL_ICONS = [
  { name: "General", component: LuTag },

  // Development
  { name: "Code", component: LuCode },
  { name: "Backend", component: LuServer },
  { name: "Database", component: LuDatabase },
  { name: "API", component: LuGlobe },
  { name: "Terminal", component: LuTerminal },
  { name: "Git", component: LuFolderGit2 },

  // Design
  { name: "Design", component: LuFigma },
  { name: "UI", component: LuLayoutTemplate },
  { name: "Art", component: LuPalette },

  // Management
  { name: "Business", component: LuBriefcase },
  { name: "Documentation", component: LuFileText },
  { name: "Task", component: LuListTodo },
  { name: "Deadline", component: LuCalendar },

  // QA / Bug
  { name: "Bug", component: LuBug },
  { name: "Testing", component: LuTestTube },
  { name: "Review", component: LuEye },

  // DevOps
  { name: "Cloud", component: LuCloud },
  { name: "Deployment", component: LuRocket },
  { name: "Security", component: LuShield },
  { name: "Settings", component: LuSettings },

  // Marketing
  { name: "Marketing", component: LuMegaphone },
  { name: "Users", component: LuUsers },
  { name: "Analytics", component: LuChartNoAxesCombined  },
  { name: "SEO", component: LuSearch },

  // Mobile
  { name: "Mobile", component: LuSmartphone },
  { name: "Important", component: MdNotificationImportant },
  { name: "Edit", component: FiEdit },
];


export const getLabelIcon = (name: string) => {
  return LABEL_ICONS.find((icon) => icon.name === name)?.component || null;
};
