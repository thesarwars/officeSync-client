// import { IReminder } from "@/types/reminderTypes";

// export const mockReminders: IReminder[] = [
//     {
//         id: "1",
//         title: "Reminder Text",
//         note: "This is a reminder note",
//         date: "2025-05-28",
//         time: "12:30 PM",
//         isDone: false,
//         createdAt: new Date(Date.now() - 60000), // 1 min ago
//     },
//     {
//         id: "2",
//         title: "Reminder Text",
//         note: "Another reminder note",
//         date: "2025-05-28",
//         time: "12:30 PM",
//         isDone: false,
//         createdAt: new Date(Date.now() - 60000),
//     },
//     {
//         id: "3",
//         title: "Reminder Text",
//         note: "Meeting with team",
//         date: "2025-05-28",
//         time: "12:30 PM",
//         isDone: false,
//         createdAt: new Date(Date.now() - 60000),
//     },
//     {
//         id: "4",
//         title: "Reminder Text",
//         note: "Submit report",
//         date: "2025-05-28",
//         time: "12:30 PM",
//         isDone: false,
//         createdAt: new Date(Date.now() - 60000),
//     },
//     {
//         id: "5",
//         title: "Reminder Text",
//         note: "Call client",
//         date: "2025-05-28",
//         time: "12:30 PM",
//         isDone: false,
//         createdAt: new Date(Date.now() - 60000),
//     },
//     {
//         id: "6",
//         title: "Reminder Text",
//         note: "Review documents",
//         date: "2025-05-28",
//         time: "12:30 PM",
//         isDone: false,
//         createdAt: new Date(Date.now() - 60000),
//     },
//     {
//         id: "7",
//         title: "Reminder Text",
//         note: "Completed task",
//         date: "2025-05-27",
//         time: "10:00 AM",
//         isDone: true,
//         createdAt: new Date(Date.now() - 86400000), // 1 day ago
//     },
//     {
//         id: "8",
//         title: "Reminder Text",
//         note: "Another completed task",
//         date: "2025-05-26",
//         time: "03:00 PM",
//         isDone: true,
//         createdAt: new Date(Date.now() - 172800000), // 2 days ago
//     },
// ];

// export const formatTimeAgo = (date: Date): string => {
//     const now = new Date();
//     const diffInMs = now.getTime() - date.getTime();
//     const diffInMinutes = Math.floor(diffInMs / 60000);
//     const diffInHours = Math.floor(diffInMs / 3600000);
//     const diffInDays = Math.floor(diffInMs / 86400000);

//     if (diffInMinutes < 1) return "Just now";
//     if (diffInMinutes < 60) return `${diffInMinutes} min ago`;
//     if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? "s" : ""} ago`;
//     return `${diffInDays} day${diffInDays > 1 ? "s" : ""} ago`;
// };
