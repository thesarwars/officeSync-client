import { StaticImageData } from "next/image";

export interface User {
    id: number;
    name: string;
    avatar: StaticImageData;
    isActive: boolean;
}

export interface IMessage {
    chatId?: number; // Chat this message belongs to
    senderId: number; // Who sent the message
    receiverId?: number;
    text: string;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface IChat {
    id: number;
    members: {
        senderId: number;
        receiverId: number;
    };
    createdAt?: Date;
    updatedAt?: Date;
    messages?: IMessage[];
    lastMessage?: string;
    unreadCount?: number;
}

// Keep old interfaces for backward compatibility during transition
export interface Member {
    id: string;
    name: string;
    avatar: StaticImageData;
    isActive: boolean;
}

export interface Message {
    id: string;
    senderId: string;
    text: string;
    timestamp: Date;
}

export interface Chat {
    id: string;
    memberId: string;
    lastMessage: string;
    timestamp: Date;
    unreadCount?: number;
    messages: Message[];
}

export interface ChatWindow {
    memberId: string;
    isMinimized: boolean;
}
