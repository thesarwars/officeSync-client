import { User, IChat, IMessage } from "./types";
import member1 from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/member1.png";
import member2 from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/member2.png";
import member3 from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/member3.png";
import member4 from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/profile1.png";
import member5 from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/profile2.png";

export const CURRENT_USER_ID = 1; // Current logged-in user

export const demoUsers: User[] = [
    {
        id: 1,
        name: "Current User",
        avatar: member1,
        isActive: true,
    },
    {
        id: 2,
        name: "John Doe",
        avatar: member2,
        isActive: true,
    },
    {
        id: 3,
        name: "Jane Smith",
        avatar: member3,
        isActive: false,
    },
    {
        id: 4,
        name: "Mike Johnson",
        avatar: member4,
        isActive: true,
    },
    {
        id: 5,
        name: "Sarah Williams",
        avatar: member5,
        isActive: false,
    },
];

// Demo messages for different chats
const chat1Messages: IMessage[] = [
    {
        chatId: 1,
        senderId: 1,
        receiverId: 2,
        text: "Hey, John. Good Morning!",
        createdAt: new Date("2025-12-05T07:20:00"),
        updatedAt: new Date("2025-12-05T07:20:00"),
    },
    {
        chatId: 1,
        senderId: 1,
        receiverId: 2,
        text: "How are you doing today?",
        createdAt: new Date("2025-12-05T07:20:30"),
        updatedAt: new Date("2025-12-05T07:20:30"),
    },
    {
        chatId: 1,
        senderId: 2,
        receiverId: 1,
        text: "Hello! Good Morning!",
        createdAt: new Date("2025-12-05T07:21:00"),
        updatedAt: new Date("2025-12-05T07:21:00"),
    },
    {
        chatId: 1,
        senderId: 2,
        receiverId: 1,
        text: "I'm doing great, thanks for asking!",
        createdAt: new Date("2025-12-05T07:21:15"),
        updatedAt: new Date("2025-12-05T07:21:15"),
    },
    {
        chatId: 1,
        senderId: 2,
        receiverId: 1,
        text: "Hello! Good Morning!",
        createdAt: new Date("2025-12-05T07:21:00"),
        updatedAt: new Date("2025-12-05T07:21:00"),
    },
    {
        chatId: 1,
        senderId: 2,
        receiverId: 1,
        text: "I'm doing great, thanks for asking!",
        createdAt: new Date("2025-12-05T07:21:15"),
        updatedAt: new Date("2025-12-05T07:21:15"),
    },
    {
        chatId: 1,
        senderId: 2,
        receiverId: 1,
        text: "Hello! Good Morning!",
        createdAt: new Date("2025-12-05T07:21:00"),
        updatedAt: new Date("2025-12-05T07:21:00"),
    },
    {
        chatId: 1,
        senderId: 2,
        receiverId: 1,
        text: "I'm doing great, thanks for asking!",
        createdAt: new Date("2025-12-05T07:21:15"),
        updatedAt: new Date("2025-12-05T07:21:15"),
    },
    {
        chatId: 1,
        senderId: 2,
        receiverId: 1,
        text: "Hello! Good Morning!",
        createdAt: new Date("2025-12-05T07:21:00"),
        updatedAt: new Date("2025-12-05T07:21:00"),
    },
    {
        chatId: 1,
        senderId: 2,
        receiverId: 1,
        text: "I'm doing great, thanks for asking!",
        createdAt: new Date("2025-12-05T07:21:15"),
        updatedAt: new Date("2025-12-05T07:21:15"),
    },
];

const chat2Messages: IMessage[] = [
    {
        chatId: 2,
        senderId: 4,
        receiverId: 1,
        text: "Hi there! How are you?",
        createdAt: new Date("2025-12-05T08:00:00"),
        updatedAt: new Date("2025-12-05T08:00:00"),
    },
    {
        chatId: 2,
        senderId: 1,
        receiverId: 4,
        text: "I'm doing great, thanks!",
        createdAt: new Date("2025-12-05T08:01:00"),
        updatedAt: new Date("2025-12-05T08:01:00"),
    },
];

export const demoChats: IChat[] = [
    {
        id: 1,
        members: {
            senderId: 1,
            receiverId: 2,
        },
        createdAt: new Date("2025-12-05T07:20:00"),
        updatedAt: new Date("2025-12-05T07:21:15"),
        messages: chat1Messages,
        lastMessage: "I'm doing great, thanks for asking!",
        unreadCount: 0,
    },
    {
        id: 2,
        members: {
            senderId: 1,
            receiverId: 4,
        },
        createdAt: new Date("2025-12-05T08:00:00"),
        updatedAt: new Date("2025-12-05T08:01:00"),
        messages: chat2Messages,
        lastMessage: "I'm doing great, thanks!",
        unreadCount: 2,
    },
    {
        id: 3,
        members: {
            senderId: 1,
            receiverId: 4,
        },
        createdAt: new Date("2025-12-05T08:00:00"),
        updatedAt: new Date("2025-12-05T08:01:00"),
        messages: chat2Messages,
        lastMessage: "I'm doing great, thanks!",
        unreadCount: 1,
    },
    {
        id: 4,
        members: {
            senderId: 1,
            receiverId: 4,
        },
        createdAt: new Date("2025-12-05T08:00:00"),
        updatedAt: new Date("2025-12-05T08:01:00"),
        messages: chat2Messages,
        lastMessage: "I'm doing great, thanks!",
        unreadCount: 3,
    },
    {
        id: 5,
        members: {
            senderId: 1,
            receiverId: 4,
        },
        createdAt: new Date("2025-12-05T08:00:00"),
        updatedAt: new Date("2025-12-05T08:01:00"),
        messages: chat2Messages,
        lastMessage: "I'm doing great, thanks!",
        unreadCount: 2,
    },
    {
        id: 6,
        members: {
            senderId: 1,
            receiverId: 4,
        },
        createdAt: new Date("2025-12-05T08:00:00"),
        updatedAt: new Date("2025-12-05T08:01:00"),
        messages: chat2Messages,
        lastMessage: "I'm doing great, thanks!",
        unreadCount: 2,
    },
    {
        id: 7,
        members: {
            senderId: 1,
            receiverId: 4,
        },
        createdAt: new Date("2025-12-05T08:00:00"),
        updatedAt: new Date("2025-12-05T08:01:00"),
        messages: chat2Messages,
        lastMessage: "I'm doing great, thanks!",
        unreadCount: 2,
    },
    {
        id: 8,
        members: {
            senderId: 1,
            receiverId: 4,
        },
        createdAt: new Date("2025-12-05T08:00:00"),
        updatedAt: new Date("2025-12-05T08:01:00"),
        messages: chat2Messages,
        lastMessage: "I'm doing great, thanks!",
        unreadCount: 5,
    },
    {
        id: 9,
        members: {
            senderId: 1,
            receiverId: 4,
        },
        createdAt: new Date("2025-12-05T08:00:00"),
        updatedAt: new Date("2025-12-05T08:01:00"),
        messages: chat2Messages,
        lastMessage: "I'm doing great, thanks!",
        unreadCount: 2,
    },
    {
        id: 10,
        members: {
            senderId: 1,
            receiverId: 4,
        },
        createdAt: new Date("2025-12-05T08:00:00"),
        updatedAt: new Date("2025-12-05T08:01:00"),
        messages: chat2Messages,
        lastMessage: "I'm doing great, thanks!",
        unreadCount: 10,
    },
];

// Helper function to get the other user in a chat
export const getOtherUserId = (chat: IChat, currentUserId: number): number => {
    return chat.members.senderId === currentUserId
        ? chat.members.receiverId
        : chat.members.senderId;
};

// Helper function to get user by ID
export const getUserById = (userId: number): User | undefined => {
    return demoUsers.find(user => user.id === userId);
};

// Helper function to find chat by ID
export const getChatById = (chatId: number): IChat | undefined => {
    return demoChats.find(chat => chat.id === chatId);
};

// Helper function to find or create chat between two users
export const findChatBetweenUsers = (userId1: number, userId2: number): IChat | undefined => {
    return demoChats.find(chat =>
        (chat.members.senderId === userId1 && chat.members.receiverId === userId2) ||
        (chat.members.senderId === userId2 && chat.members.receiverId === userId1)
    );
};
