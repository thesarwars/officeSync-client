'use client';

import { useEffect } from 'react';
import { useSocketContext } from '@/providers/socket-provider';
import { TaskUpdate,  TaskAssignment } from '@/types/socket-types';
import { useDispatch } from 'react-redux';
import { baseApi } from '@/lib/api/baseApi';

export function useTaskSubscription(taskId: string | null) {
  const { socket, isConnected } = useSocketContext();
  const dispatch = useDispatch();

  useEffect(() => {
    if (!socket || !isConnected || !taskId) return;

    // Subscribe to task updates
    socket.emit('task:subscribe', { taskId }, (response: { status: string; taskId: string }) => {
      console.log('Subscribed to task:', response);
    });

    // Listen for task updates
    socket.on('task:updated', (update: TaskUpdate) => {
      if (update.taskId === taskId) {
        // console.log('Task updated:', update);
        
        // Invalidate RTK Query cache for the task itself
        dispatch(baseApi.util.invalidateTags([
          { type: 'Task', id: taskId },
          'Task'
        ]));

        // Invalidate Project Activity Log to get rich server-side text
        if (update.projectId) {
          dispatch(baseApi.util.invalidateTags([{ type: "ProjectActivityLog", id: update.projectId }]));
        }
      }
    });

    // Listen for status changes
    // socket.on('task:status-changed', (update: TaskStatusChanged) => {
    //   if (update.taskId === taskId) {
    //     console.log('Task status changed:', update);
        
    //     // Invalidate RTK Query cache
    //     dispatch(baseApi.util.invalidateTags([
    //       { type: 'Task', id: taskId },
    //       'Task'
    //     ]));
    //   }
    // });

    // Listen for task assignments
    socket.on('task:assigned', (update: TaskAssignment) => {
      if (update.taskId === taskId) {
        // Invalidate Project Activity Log
        if (update.projectId) {
          dispatch(baseApi.util.invalidateTags([{ type: "ProjectActivityLog", id: update.projectId }]));
        }
      }
    });

    socket.on('task:unassigned', (update: TaskAssignment) => {
      if (update.taskId === taskId) {
        // Invalidate RTK Query cache
        dispatch(baseApi.util.invalidateTags([
          { type: 'Task', id: taskId },
          'Task'
        ]));

        // Invalidate Project Activity Log
        if (update.projectId) {
          dispatch(baseApi.util.invalidateTags([{ type: "ProjectActivityLog", id: update.projectId }]));
        }
      }
    });

    // Cleanup
    return () => {
      socket.emit('task:unsubscribe', { taskId });
      socket.off('task:updated');
      socket.off('task:status-changed');
      socket.off('task:assigned');
      socket.off('task:unassigned');
    };
  }, [socket, isConnected, taskId, dispatch]);

  return null;
}
