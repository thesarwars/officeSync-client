"use client";

import { MobileChatWindow } from "@/components/modules/dashboard/chat/MobileChatWindow";
import { use } from "react";

interface ChatWindowPageProps {
    params: Promise<{
        chatId: string;
    }>;
}

export default function ChatWindowPage({ params }: ChatWindowPageProps) {
    const { chatId } = use(params);

    return <MobileChatWindow chatId={chatId} />;
}