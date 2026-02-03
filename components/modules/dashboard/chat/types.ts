

import { ChatParticipant } from "@/types/chatType/chatType";

export interface ChatWindow {
    memberId: string;
    isMinimized: boolean;
    participant?: ChatParticipant;
}

