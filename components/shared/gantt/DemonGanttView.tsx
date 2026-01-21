// /* eslint-disable @typescript-eslint/no-explicit-any */
// import { useEffect, useRef, useState } from "react";
// import { FaDollarSign } from "react-icons/fa6";

// // Task interface (used by both projects and standalone tasks)
// interface TaskItem {
//     id?: number;
//     name: string;
//     status: {
//         name: string;
//         color: string;
//     };
//     team?: string;
//     assignees: string[];
//     startDate: string;
//     endDate: string;
//     priority: string;
//     budgetIssues?: {
//         name: string;
//         startDate: string;
//         endDate: string;
//     };
//     subTask?: TaskItem[];
//     subTasks?: TaskItem[];
// }

// // Project interface (for project-based Gantt)
// interface ProjectItem {
//     id: number;
//     projectName: string;
//     projectImage: any;
//     status: {
//         name: string;
//         icon: any;
//     };
//     priority: string;
//     team: string;
//     lead: {
//         name: string;
//         profileImage: string;
//     };
//     startDate: string;
//     endDate: string;
//     task: TaskItem[];
// }

// interface SelectedProjectTask {
//     projectId: number;
//     taskIndex: number;
// }

// interface SelectedStandaloneTask {
//     taskId: number;
// }

// interface GanttViewProps {
//     // For project-based Gantt
//     projects?: ProjectItem[];
//     expandedProjects?: number[];
//     selectedTask?: SelectedProjectTask | null;

//     // For task-based Gantt
//     tasks?: TaskItem[];
//     expandedTasks?: number[];
//     selectedStandaloneTask?: SelectedStandaloneTask | null;

//     // Common props
//     scrollToToday?: boolean;
//     viewMode?: "daily" | "monthly";
// }

// const DemoGanttView = ({
//     projects,
//     expandedProjects = [],
//     selectedTask,
//     tasks,
//     expandedTasks = [],
//     selectedStandaloneTask,
//     scrollToToday = false,
//     viewMode = "daily",
// }: GanttViewProps) => {
//     const scrollContainerRef = useRef<HTMLDivElement>(null);

//     // Dynamically calculate current month and year
//     const getCurrentMonthYear = () => {
//         const now = new Date();
//         const monthName = now.toLocaleDateString("en-US", { month: "short" });
//         const year = now.getFullYear();
//         return `${monthName} - ${year}`;
//     };

//     const [currentMonth] = useState(getCurrentMonthYear());

//     // Determine if we're in project mode or task mode
//     const isProjectMode = !!projects;
//     const isTaskMode = !!tasks;

//     // Generate timeline dates
//     const generateTimeline = () => {
//         const now = new Date();
//         const currentYear = now.getFullYear();
//         const currentMonthIndex = now.getMonth();

//         if (viewMode === "monthly") {
//             // Generate 12 months starting from current month
//             const months = [];
//             const startDate = new Date(currentYear, currentMonthIndex, 1);
//             for (let i = 0; i < 12; i++) {
//                 const date = new Date(startDate);
//                 date.setMonth(startDate.getMonth() + i);
//                 months.push({
//                     label: date.toLocaleDateString("en-US", { month: "short" }),
//                     date: date,
//                 });
//             }
//             return months;
//         } else {
//             // Generate daily view for current month
//             const days = [];
//             const daysInMonth = new Date(currentYear, currentMonthIndex + 1, 0).getDate();

//             for (let i = 1; i <= daysInMonth; i++) {
//                 days.push({
//                     label: String(i).padStart(2, "0"),
//                     date: new Date(currentYear, currentMonthIndex, i),
//                 });
//             }
//             return days;
//         }
//     };

//     const timeline = generateTimeline();

//     // Calculate bar position and width
//     const calculateBarStyle = (startDate: string, endDate: string) => {
//         const start = new Date(startDate);
//         const end = new Date(endDate);
//         const timelineStart = timeline[0].date;

//         // Calculate column width (each day/month is 44px)
//         const columnWidth = 44;

//         if (viewMode === "monthly") {
//             const startMonth =
//                 (start.getFullYear() - timelineStart.getFullYear()) * 12 +
//                 start.getMonth() -
//                 timelineStart.getMonth();
//             const endMonth =
//                 (end.getFullYear() - timelineStart.getFullYear()) * 12 +
//                 end.getMonth() -
//                 timelineStart.getMonth();

//             const left = startMonth * columnWidth;
//             const width = (endMonth - startMonth + 1) * columnWidth - 8;

//             return { left: `${left}px`, width: `${width}px` };
//         } else {
//             const startDay = Math.floor(
//                 (start.getTime() - timelineStart.getTime()) / (1000 * 60 * 60 * 24)
//             );
//             const endDay = Math.floor(
//                 (end.getTime() - timelineStart.getTime()) / (1000 * 60 * 60 * 24)
//             );

//             const left = startDay * columnWidth;
//             const width = (endDay - startDay + 1) * columnWidth - 8;

//             return { left: `${left}px`, width: `${width}px` };
//         }
//     };

//     // Get task status color
//     const getTaskStatusColor = (color: string) => {
//         const colors: { [key: string]: { bg: string; border: string } } = {
//             purple: { bg: "bg-purple-100", border: "border-purple-500" },
//             green: { bg: "bg-green-100", border: "border-green-500" },
//             blue: { bg: "bg-blue-100", border: "border-blue-500" },
//             orange: { bg: "bg-orange-100", border: "border-orange-500" },
//             red: { bg: "bg-red-100", border: "border-red-500" },
//         };
//         return colors[color] || { bg: "bg-gray-100", border: "border-gray-500" };
//     };

//     // Scroll to today
//     useEffect(() => {
//         if (scrollToToday && scrollContainerRef.current) {
//             const today = new Date();
//             const todayIndex = timeline.findIndex(
//                 (item) =>
//                     item.date.getDate() === today.getDate() &&
//                     item.date.getMonth() === today.getMonth()
//             );

//             if (todayIndex !== -1) {
//                 const scrollPosition = todayIndex * 44 - 200;
//                 scrollContainerRef.current.scrollTo({
//                     left: scrollPosition,
//                     behavior: "smooth",
//                 });
//             }
//         }
//     }, [scrollToToday, timeline]);

//     // Check if date is today
//     const isToday = (date: Date) => {
//         const today = new Date();
//         return (
//             date.getDate() === today.getDate() &&
//             date.getMonth() === today.getMonth() &&
//             date.getFullYear() === today.getFullYear()
//         );
//     };

//     // Get selected task data for project mode
//     const getSelectedProjectTaskData = () => {
//         if (!selectedTask || !projects) return null;

//         const project = projects.find((p) => p.id === selectedTask.projectId);
//         if (!project) return null;

//         const task = project.task[selectedTask.taskIndex];
//         if (!task) return null;

//         return { project, task };
//     };

//     // Get selected task data for task mode
//     const getSelectedStandaloneTaskData = () => {
//         if (!selectedStandaloneTask || !tasks) return null;

//         const task = tasks.find((t) => t.id === selectedStandaloneTask.taskId);
//         if (!task) return null;

//         return { task };
//     };

//     const selectedProjectTaskData = isProjectMode && selectedTask ? getSelectedProjectTaskData() : null;
//     const selectedStandaloneTaskData = isTaskMode && selectedStandaloneTask ? getSelectedStandaloneTaskData() : null;

//     return (
//         <div className="h-full overflow-y-auto flex flex-col min-w-full">
//             {/* Timeline Header */}
//             <div className="border-b border-gray-200">
//                 {/* Month/Year Display */}
//                 <div className="h-[60px] flex items-center justify-center border-b border-gray-100">
//                     <span className="text-[16px] font-semibold text-gray-900">
//                         {currentMonth}
//                     </span>
//                 </div>

//                 {/* Date Numbers */}
//                 <div
//                     ref={scrollContainerRef}
//                     className="h-[32px] overflow-x-auto overflow-y-hidden scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100"
//                 >
//                     <div className="flex px-4" style={{ minWidth: "max-content" }}>
//                         {timeline.map((item, index) => (
//                             <div
//                                 key={index}
//                                 className={`w-[44px] h-[32px] flex items-center justify-center text-xs font-medium border-r border-gray-100 ${isToday(item.date)
//                                         ? "bg-blue-50 text-blue-600"
//                                         : "text-gray-600"
//                                     }`}
//                             >
//                                 {item.label}
//                             </div>
//                         ))}
//                     </div>
//                 </div>
//             </div>

//             {/* Gantt Chart Body */}
//             <div className="flex-1 overflow-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
//                 <div className="px-4 h-full" style={{ minWidth: "max-content" }}>
//                     {/* Project Mode - Show selected task details */}
//                     {isProjectMode && selectedTask && selectedProjectTaskData ? (
//                         <div className="relative min-h-full border-b-2 border-gray-300" style={{ width: `${timeline.length * 44}px` }}>
//                             {/* Grid Background */}
//                             <div className="absolute inset-0 flex">
//                                 {timeline.map((_, index) => (
//                                     <div
//                                         key={index}
//                                         className={`w-[44px] h-full border-r border-gray-100 ${index % 2 === 0 ? "bg-white" : "bg-[#f6f6f6]"
//                                             }`}
//                                     />
//                                 ))}
//                             </div>

//                             {/* Project Name Card */}
//                             <div
//                                 className="absolute top-4 h-[36px] rounded-lg bg-purple-50 border border-purple-200 flex items-center px-4"
//                                 style={calculateBarStyle(
//                                     selectedProjectTaskData.project.startDate,
//                                     selectedProjectTaskData.project.endDate
//                                 )}
//                             >
//                                 <span className="text-sm font-medium text-gray-900 truncate">
//                                     {selectedProjectTaskData.project.projectName}
//                                 </span>
//                             </div>

//                             {/* Task Card */}
//                             <div
//                                 className="absolute top-14 h-[36px] rounded-lg bg-green-50 border border-green-200 flex items-center px-4 gap-2"
//                                 style={calculateBarStyle(
//                                     selectedProjectTaskData.task.startDate,
//                                     selectedProjectTaskData.task.endDate
//                                 )}
//                             >
//                                 <div className="w-2 h-2 rounded-full bg-green-500"></div>
//                                 <span className="text-sm font-medium text-gray-900 truncate">
//                                     {selectedProjectTaskData.task.name}
//                                 </span>
//                             </div>

//                             {/* Budget Issues Card */}
//                             {selectedProjectTaskData.task.budgetIssues && (
//                                 <div
//                                     className="absolute top-24 h-[36px] rounded-lg bg-red-50 border border-red-200 flex items-center px-4 gap-2"
//                                     style={calculateBarStyle(
//                                         selectedProjectTaskData.task.budgetIssues.startDate,
//                                         selectedProjectTaskData.task.budgetIssues.endDate
//                                     )}
//                                 >
//                                     <div className="w-5 h-5 rounded-full bg-red-500 flex items-center justify-center">
//                                         <FaDollarSign className="w-3 h-3 text-white" />
//                                     </div>
//                                     <span className="text-sm font-medium text-gray-900 truncate">
//                                         {selectedProjectTaskData.task.budgetIssues.name}
//                                     </span>
//                                 </div>
//                             )}

//                             {/* Child Tasks */}
//                             {selectedProjectTaskData.task.subTask &&
//                                 selectedProjectTaskData.task.subTask.map((subTask, idx) => (
//                                     <div
//                                         key={idx}
//                                         className="absolute h-[36px] rounded-lg bg-white border border-gray-200 flex items-center px-4"
//                                         style={{
//                                             ...calculateBarStyle(
//                                                 subTask.startDate,
//                                                 subTask.endDate
//                                             ),
//                                             top: `${140 + idx * 40}px`,
//                                         }}
//                                     >
//                                         <span className="text-sm text-gray-900 truncate">
//                                             {subTask.name}
//                                         </span>
//                                     </div>
//                                 ))}
//                         </div>
//                     ) : null}

//                     {/* Task Mode - Show selected standalone task details */}
//                     {isTaskMode && selectedStandaloneTask && selectedStandaloneTaskData ? (
//                         <div className="relative min-h-full border-b-2 border-gray-300" style={{ width: `${timeline.length * 44}px` }}>
//                             {/* Grid Background */}
//                             <div className="absolute inset-0 flex">
//                                 {timeline.map((_, index) => (
//                                     <div
//                                         key={index}
//                                         className={`w-[44px] h-full border-r border-gray-100 ${index % 2 === 0 ? "bg-white" : "bg-[#f6f6f6]"
//                                             }`}
//                                     />
//                                 ))}
//                             </div>

//                             {/* Task Card */}
//                             <div
//                                 className="absolute top-4 h-[36px] rounded-lg bg-green-50 border border-green-200 flex items-center px-4 gap-2"
//                                 style={calculateBarStyle(
//                                     selectedStandaloneTaskData.task.startDate,
//                                     selectedStandaloneTaskData.task.endDate
//                                 )}
//                             >
//                                 <div className="w-2 h-2 rounded-full bg-green-500"></div>
//                                 <span className="text-sm font-medium text-gray-900 truncate">
//                                     {selectedStandaloneTaskData.task.name}
//                                 </span>
//                             </div>

//                             {/* Budget Issues Card */}
//                             {selectedStandaloneTaskData.task.budgetIssues && (
//                                 <div
//                                     className="absolute top-14 h-[36px] rounded-lg bg-red-50 border border-red-200 flex items-center px-4 gap-2"
//                                     style={calculateBarStyle(
//                                         selectedStandaloneTaskData.task.budgetIssues.startDate,
//                                         selectedStandaloneTaskData.task.budgetIssues.endDate
//                                     )}
//                                 >
//                                     <div className="w-5 h-5 rounded-full bg-red-500 flex items-center justify-center">
//                                         <FaDollarSign className="w-3 h-3 text-white" />
//                                     </div>
//                                     <span className="text-sm font-medium text-gray-900 truncate">
//                                         {selectedStandaloneTaskData.task.budgetIssues.name}
//                                     </span>
//                                 </div>
//                             )}

//                             {/* Subtasks */}
//                             {(selectedStandaloneTaskData.task.subTasks || selectedStandaloneTaskData.task.subTask) &&
//                                 (selectedStandaloneTaskData.task.subTasks || selectedStandaloneTaskData.task.subTask)!.map((subTask, idx) => (
//                                     <div
//                                         key={idx}
//                                         className="absolute h-[36px] rounded-lg bg-white border border-gray-200 flex items-center px-4"
//                                         style={{
//                                             ...calculateBarStyle(
//                                                 subTask.startDate,
//                                                 subTask.endDate
//                                             ),
//                                             top: `${100 + idx * 40}px`,
//                                         }}
//                                     >
//                                         <span className="text-sm text-gray-900 truncate">
//                                             {subTask.name}
//                                         </span>
//                                     </div>
//                                 ))}
//                         </div>
//                     ) : null}
//                 </div>
//             </div>
//         </div>
//     );
// };

// export default DemoGanttView;