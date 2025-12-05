import { MobileChatWindow } from "@/components/modules/dashboard/chat/MobileChatWindow";
import { getChatById, getOtherUserId, getUserById, CURRENT_USER_ID } from "@/components/modules/dashboard/chat/demoData";
import { notFound } from "next/navigation";

interface ChatWindowPageProps {
    params: Promise<{
        chatId: string;
    }>;
}

export default async function ChatWindowPage({ params }: ChatWindowPageProps) {
    const { chatId: chatIdStr } = await params;
    const chatId = parseInt(chatIdStr);

    // Find the chat
    const chat = getChatById(chatId);

    if (!chat) {
        notFound();
    }

    // Get the other user in the chat
    const otherUserId = getOtherUserId(chat, CURRENT_USER_ID);
    const user = getUserById(otherUserId);

    if (!user) {
        notFound();
    }

    const messages = chat.messages || [];

    return (
        <div className="lg:hidden">
            <MobileChatWindow chat={chat} user={user} messages={messages} />
        </div>
    );
}
