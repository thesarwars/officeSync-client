'use client';

import { useEffect } from 'react';
import { useSocketContext } from '@/providers/socket-provider';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useDispatch } from 'react-redux';
import { store } from '@/lib/store';
import { moveReminderInCache } from '@/lib/utils/RtkQueryReminderCacheUpdate';
import type { ReminderEvent } from '@/types/socket-types';
import { playNotificationSound } from '@/lib/utils/soundUtils';

export function ReminderListener() {
  const { socket, isConnected } = useSocketContext();
  const router = useRouter();
  const dispatch = useDispatch();

  useEffect(() => {
    if (!socket || !isConnected) return;

    socket.on('reminder:triggered', (reminder: ReminderEvent) => {
      // console.log('Reminder triggered:', reminder);

      const isEmailFollowup = reminder?.type === 'email_followup';
      const title = reminder?.title || (isEmailFollowup ? 'Email Followup' : 'Reminder');
      const note = reminder?.note || reminder?.body || (isEmailFollowup ? 'You have an email followup reminder' : 'You have a general reminder');

      // Play sound
      playNotificationSound();

      // Determine if "View" button should be shown
      const canView = !!(reminder?.conversationId || reminder?.targetType === 'project' || reminder?.targetType === 'task');

      // Show custom toast with professional design
      toast.custom((t) => (
        <div className="bg-white rounded-lg shadow-[0_4px_24px_rgba(0,0,0,0.08)] border border-gray-100 p-4 min-w-[400px] max-w-[480px] relative animate-in slide-in-from-top-2 duration-200">
          {/* Close button in top right */}
          <button 
            onClick={() => toast.dismiss(t)}
            className="absolute top-3 right-3 p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded transition-all"
            aria-label="Close notification"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>

          {/* Content area */}
          <div className="pr-8">
            {/* Icon and Title */}
            <div className="flex items-start gap-3 mb-2">
              <div className="shrink-0 w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-600">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                  <line x1="12" y1="9" x2="12" y2="13"></line>
                  <line x1="12" y1="17" x2="12.01" y2="17"></line>
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-semibold text-gray-900 mb-1">
                  {title}
                </h4>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {note}
                </p>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-2 mt-4 pl-12">
              <button 
                onClick={() => toast.dismiss(t)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-green-200 rounded-md hover:bg-green-50 hover:border-green-300 transition-colors"
              >
                Okay
              </button>
              
              <button 
                onClick={() => toast.dismiss(t)}
                className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 border border-red-200 rounded-md hover:bg-red-50 hover:border-red-300 transition-colors"
              >
                Cancel
              </button>

              {canView && (
                <button 
                  onClick={() => {
                    if (isEmailFollowup && reminder?.conversationId) {
                      router.push(`/inbox/${reminder?.conversationId}`);
                    } else if (reminder?.targetType === 'project' && reminder?.targetId) {
                      router.push(`/project/${reminder?.targetId}`);
                    } else if (reminder?.targetType === 'task' && reminder?.targetId) {
                      router.push(`/task/${reminder?.targetId}`);
                    }
                    toast.dismiss(t);
                  }}
                  className="ml-auto px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors shadow-sm"
                >
                  View
                </button>
              )}
            </div>
          </div>
        </div>
      ), {
        duration: Infinity,
        position: 'top-center',
      });

      // SMART MANUAL CACHE UPDATE: Auto-move triggered reminders to "completed"
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const updatedReminder = { ...reminder, status: 'completed' } as any;
      moveReminderInCache(dispatch, store.getState(), 'scheduled', 'completed', updatedReminder);
    });

    return () => {
      socket.off('reminder:triggered');
    };
  }, [socket, isConnected, router, dispatch]);

  return null;
}