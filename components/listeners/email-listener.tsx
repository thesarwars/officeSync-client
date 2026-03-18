'use client';

import { useEffect } from 'react';
import { useSocketContext } from '@/providers/socket-provider';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useDispatch } from 'react-redux';
import { emailApi } from '@/lib/api/emailApi';
import { EmailNewEvent } from '@/types/socket-types';
import { playNotificationSound } from '@/lib/utils/soundUtils';

export function EmailListener() {
  const { socket, isConnected } = useSocketContext();
  const router = useRouter();
  const dispatch = useDispatch();

  useEffect(() => {
    if (!socket || !isConnected) return;

    // Listen for direct email:new events
    socket.on('email:new', (event: EmailNewEvent) => {
      console.log('[RT Debug] Received direct email:new event:', event);

      // Play sound
      playNotificationSound();

      // Show toast with action button
      toast.info(`New Email: ${event?.subject}`, {
        description: `From: ${event?.from?.emailAddress?.name || event?.from?.emailAddress?.address}`,
        action: {
          label: 'View',
          onClick: () => {
            // Navigate to the conversation
            router.push(`/inbox/${event?.conversationId}`);
          },
        },
        duration: 8000, // Show for longer than generic notifications
        closeButton: true,
      });

      // Invalidate tags to refresh UI
      dispatch(
        emailApi.util.invalidateTags([
          'EmailUnreadCount',                                      // Refreshes unread counts
          { type: 'emailList', id: 'LIST_inbox' },       // Refreshes the inbox list
          { type: 'Conversation', id: event?.conversationId } // Refreshes the conversation details if open
        ])
      );
    });

    return () => {
      socket.off('email:new');
    };
  }, [socket, isConnected, router, dispatch]);

  return null;
}