'use client';

import { useEffect } from 'react';
import { useSocketContext } from '@/providers/socket-provider';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useDispatch } from 'react-redux';
import { remindersApi } from '@/lib/api/remindersApi';
import { ReminderEvent } from '@/types/socket-types';

export function ReminderListener() {
  const { socket, isConnected } = useSocketContext();
  const router = useRouter();
  const dispatch = useDispatch();

  useEffect(() => {
    if (!socket || !isConnected) return;

    socket.on('reminder:triggered', (reminder: ReminderEvent) => {
      console.log('Reminder triggered:', reminder);

      // Show toast with action button
      toast.info('Reminder', {
        description: reminder.body,
        action: reminder.targetId
          ? {
              label: 'View',
              onClick: () => {
                // Navigate to the target (project, task, etc.)
                if (reminder.targetType === 'project') {
                  router.push(`/projects/${reminder.targetId}`);
                } else if (reminder.targetType === 'task') {
                  router.push(`/tasks/${reminder.targetId}`);
                }
              },
            }
          : undefined,
        duration: 10000, // Show for 10 seconds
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
