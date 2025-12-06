import { INotification } from "@/types/notificationTypes";

const avatarImage = "/assets/dashboard-svg/team1.png";


export const mockNotifications: INotification[] = [
    {
        id: 1,
        taskName: "Design Homepage Mockup",
        summary: "eleantitis assign this task to you",
        isRead: false,
        image: avatarImage,
        createdAt: new Date(Date.now() - 1 * 60 * 1000), // 1 min ago
        updatedAt: new Date(Date.now() - 1 * 60 * 1000),
    },
    {
        id: 2,
        taskName: "API Integration",
        summary: "eleantitis assign this task to you",
        isRead: false,
        image: avatarImage,
        createdAt: new Date(Date.now() - 5 * 60 * 1000), // 5 min ago
        updatedAt: new Date(Date.now() - 5 * 60 * 1000),
    },
    {
        id: 3,
        taskName: "Database Schema Update",
        summary: "eleantitis assign this task to you",
        isRead: true,
        image: avatarImage,
        createdAt: new Date(Date.now() - 15 * 60 * 1000), // 15 min ago
        updatedAt: new Date(Date.now() - 15 * 60 * 1000),
    },
    {
        id: 4,
        taskName: "User Authentication Flow",
        summary: "eleantitis assign this task to you",
        isRead: false,
        image: avatarImage,
        createdAt: new Date(Date.now() - 30 * 60 * 1000), // 30 min ago
        updatedAt: new Date(Date.now() - 30 * 60 * 1000),
    },
    {
        id: 5,
        taskName: "Payment Gateway Setup",
        summary: "eleantitis assign this task to you",
        isRead: true,
        image: avatarImage,
        createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 hour ago
        updatedAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
    },
    {
        id: 6,
        taskName: "Email Template Design",
        summary: "eleantitis assign this task to you",
        isRead: false,
        image: avatarImage,
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
        updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    },
    {
        id: 7,
        taskName: "Mobile Responsiveness",
        summary: "eleantitis assign this task to you",
        isRead: true,
        image: avatarImage,
        createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3 hours ago
        updatedAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
    },
    {
        id: 8,
        taskName: "Code Review",
        summary: "eleantitis assign this task to you",
        isRead: false,
        image: avatarImage,
        createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000), // 5 hours ago
        updatedAt: new Date(Date.now() - 5 * 60 * 60 * 1000),
    },
    {
        id: 9,
        taskName: "Bug Fixes",
        summary: "eleantitis assign this task to you",
        isRead: true,
        image: avatarImage,
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
        updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    },
    {
        id: 10,
        taskName: "Performance Optimization",
        summary: "eleantitis assign this task to you",
        isRead: false,
        image: avatarImage,
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
        updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    },
    {
        id: 11,
        taskName: "Documentation Update",
        summary: "eleantitis assign this task to you",
        isRead: true,
        image: avatarImage,
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
        updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    },
    {
        id: 12,
        taskName: "Security Audit",
        summary: "eleantitis assign this task to you",
        isRead: false,
        image: avatarImage,
        createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), // 4 days ago
        updatedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
    },
];

// Helper function to format time ago
export const formatTimeAgo = (date: Date): string => {
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

    if (diffInMinutes < 1) return "Just now";
    if (diffInMinutes < 60) return `${diffInMinutes} min ago`;
    if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? "s" : ""} ago`;
    return `${diffInDays} day${diffInDays > 1 ? "s" : ""} ago`;
};
