import { Member, Chat, Message } from "./types";
import member1 from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/member1.png";
import member2 from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/member2.png";
import member3 from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/member3.png";
import member4 from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/profile1.png";
import member5 from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/profile2.png";

export const CURRENT_USER_ID = "current-user";

export const demoMembers: Member[] = [
    {
        id: "member-1",
        name: "Member 1",
        avatar: member1,
        isActive: true,
    },
    {
        id: "member-2",
        name: "Member 2",
        avatar: member2,
        isActive: true,
    },
    {
        id: "member-3",
        name: "Member 3",
        avatar: member3,
        isActive: false,
    },
    {
        id: "member-4",
        name: "Member 4",
        avatar: member4,
        isActive: true,
    },
    {
        id: "member-5",
        name: "Member 5",
        avatar: member5,
        isActive: false,
    },
];

const demoMessages: Record<string, Message[]> = {
    "member-2": [
        {
            id: "msg-1",
            senderId: CURRENT_USER_ID,
            text: "Hey, Member 1. Good Morning!",
            timestamp: new Date("2025-11-24T07:20:00"),
        },
        {
            id: "msg-2",
            senderId: CURRENT_USER_ID,
            text: "Hey, Member 1. Good Morning!",
            timestamp: new Date("2025-11-24T07:20:30"),
        },
        {
            id: "msg-3",
            senderId: "member-2",
            text: "Hello, Member 2 Good Morning!",
            timestamp: new Date("2025-11-24T07:21:00"),
        },
        {
            id: "msg-4",
            senderId: "member-2",
            text: "Hello, Member 2 Good Morning!",
            timestamp: new Date("2025-11-24T07:21:15"),
        },
    ],
    "member-1": [
        {
            id: "msg-5",
            senderId: "member-1",
            text: "Hi there! How are you?",
            timestamp: new Date("2025-11-24T08:00:00"),
        },
        {
            id: "msg-6",
            senderId: CURRENT_USER_ID,
            text: "I'm doing great, thanks!",
            timestamp: new Date("2025-11-24T08:01:00"),
        },
    ],
};

export const demoChats: Chat[] = [
    {
        id: "chat-1",
        memberId: "member-2",
        lastMessage: "Hello, Member 2 Good Morning!",
        timestamp: new Date("2025-11-24T07:21:15"),
        unreadCount: 0,
        messages: demoMessages["member-2"],
    },
    {
        id: "chat-2",
        memberId: "member-1",
        lastMessage: "I'm doing great, thanks!",
        timestamp: new Date("2025-11-24T08:01:00"),
        unreadCount: 2,
        messages: demoMessages["member-1"],
    },
];
