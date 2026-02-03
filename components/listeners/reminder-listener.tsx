'use client';

import { useEffect } from 'react';
import { useSocketContext } from '@/providers/socket-provider';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useDispatch } from 'react-redux';
import { remindersApi } from '@/lib/api/remindersApi';
import { ReminderEvent } from '@/types/socket-types';
import { playNotificationSound } from '@/lib/utils/soundUtils';

export function ReminderListener() {
  const { socket, isConnected } = useSocketContext();
  const router = useRouter();
  const dispatch = useDispatch();

  useEffect(() => {
    if (!socket || !isConnected) return;

    socket.on('reminder:triggered', (reminder: ReminderEvent) => {
      console.log('Reminder triggered:', reminder);

      const isEmailFollowup = reminder?.type === 'email_followup';
      const title = isEmailFollowup ? 'Email Followup' : 'Reminder';
      const description = isEmailFollowup 
        ? 'You have an email followup reminder' 
        : (reminder?.title || 'You have a general reminder');

      // Play sound
      playNotificationSound();

      // Show toast with action button
      toast.info(title, {
        description: description,
        action: (isEmailFollowup ? reminder?.conversationId : reminder?.targetId)
          ? {
              label: 'View',
              onClick: () => {
                // Navigate to the target
                if (isEmailFollowup && reminder?.conversationId) {
                    router.push(`/inbox/${reminder?.conversationId}`);
                } else if (reminder?.targetType === 'project') {
                  router.push(`/project/${reminder?.targetId}`);
                } else if (reminder?.targetType === 'task') {
                  router.push(`/task/${reminder?.targetId}`);
                }
              },
            }
          : undefined,
        duration: Infinity,
        closeButton: true,
      });

      // Invalidate reminders cache
      dispatch(remindersApi.util.invalidateTags(['Reminder']));
    });

    return () => {
      socket.off('reminder:triggered');
    };
  }, [socket, isConnected, router, dispatch]);

  return null;
}
