import { MobileChatList } from "@/components/modules/dashboard/chat/MobileChatList";
import { demoChats, demoUsers } from "@/components/modules/dashboard/chat/demoData";


export default function ChatPage() {
    // For now, we'll show the mobile chat list on all devices
    // You can add device detection logic here if needed

    return (
        <MobileChatList chats={demoChats} users={demoUsers} />
    );
}
