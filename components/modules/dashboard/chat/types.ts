import { StaticImageData } from "next/image";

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
