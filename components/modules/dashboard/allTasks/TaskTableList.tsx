"use client";
import TasksTable from "../shared/TasksTableLists";

const demoTaskData = [
  {
    id: 1,
    name: "1st task created",
    projectName: "Project 2",
    projectIcon: "/assets/dashboard-svg/ProjectsIcon/project-2.png",
    label: "Bug",
    fromDate: "2024-01-15",
    toDate: "2024-03-20",
    status: {
      name: "To-do",
      color: "lime-400",
    },
    parentTask: "",
    member: "/assets/dashboard-svg/TasksIcon/member1.png",
  },
  {
    id: 2,
    name: "2nd task created",
    projectName: "Project 2",
    projectIcon: "/assets/dashboard-svg/ProjectsIcon/project-2.png",
    label: "Bug",
    fromDate: "2024-01-15",
    toDate: "2024-03-20",
    status: {
      name: "To-do",
      color: "lime-400",
    },
    parentTask: "1st task created",
    member: "/assets/dashboard-svg/TasksIcon/member1.png",
  },
  {
    id: 3,
    name: "3rd task created",
    projectName: "Project 2",
    projectIcon: "/assets/dashboard-svg/ProjectsIcon/project-2.png",
    label: "Bug",
    fromDate: "2024-01-15",
    toDate: "2024-07-30",
    status: {
      name: "To-do",
      color: "lime-400",
    },
    parentTask: "2nd task created",
    member: "/assets/dashboard-svg/TasksIcon/member1.png",
  },
  {
    id: 4,
    name: "4th task created",
    projectName: "Project 2",
    projectIcon: "/assets/dashboard-svg/ProjectsIcon/project-2.png",
    label: "Bug",
    fromDate: "2024-01-15",
    toDate: "2024-03-20",
    status: {
      name: "Brainstorm",
      color: "purple-400",
    },
    parentTask: "3rd task created",
    member: "/assets/dashboard-svg/TasksIcon/member1.png",
  },
  {
    id: 5,
    name: "5th task created",
    projectName: "Project 2",
    projectIcon: "/assets/dashboard-svg/ProjectsIcon/project-2.png",
    label: "Bug",
    fromDate: "2024-01-15",
    toDate: "2024-03-20",
    status: {
      name: "Brainstorm",
      color: "purple-400",
    },
    parentTask: "2nd task created",
    member: "/assets/dashboard-svg/TasksIcon/member1.png",
  },
];

const TaskTableList = () => {
  // In the future, fetch data from API here
  // const { data, isLoading } = useGetAllTasks();

  return <TasksTable data={demoTaskData} />;
};

export default TaskTableList;
