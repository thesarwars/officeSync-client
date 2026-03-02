'use client';

import { useEffect, useState } from 'react';
import { useSocketContext } from '@/providers/socket-provider';
import { ProjectUpdate,  ProjectMemberChanged } from '@/types/socket-types';
import { useDispatch } from 'react-redux';
import { baseApi } from '@/lib/api/baseApi';

export function useProjectSubscription(projectId: string | null) {
  const { socket, isConnected } = useSocketContext();
  const [updates, setUpdates] = useState<ProjectUpdate[]>([]);
  const dispatch = useDispatch();

  useEffect(() => {
    if (!socket || !isConnected || !projectId) return;

    // Subscribe to project updates
    socket.emit('project:subscribe', { projectId }, (response: { status: string; projectId: string }) => {
      console.log('Subscribed to project:', response);
    });

    // Listen for project updates
    socket.on('project:updated', (update: ProjectUpdate) => {
      if (update.projectId === projectId) {
        // console.log('Project updated:', update);
        setUpdates((prev) => [update, ...prev]);
        
        // Invalidate RTK Query cache
        dispatch(baseApi.util.invalidateTags([
          { type: 'Project', id: projectId },
          'Project'
        ]));
      }
    });

    // Listen for status changes
    // socket.on('project:status-changed', (update: ProjectStatusChanged) => {
    //   if (update.projectId === projectId) {
    //     console.log('Project status changed:', update);
        
    //     // Invalidate RTK Query cache
    //     dispatch(baseApi.util.invalidateTags([
    //       { type: 'Project', id: projectId },
    //       'Project'
    //     ]));
    //   }
    // });

    // Listen for member changes
    socket.on('project:member-added', (update: ProjectMemberChanged) => {
      if (update.projectId === projectId) {
        // console.log('Project member added:', update);
        
        // Invalidate RTK Query cache
        dispatch(baseApi.util.invalidateTags([
          { type: 'Project', id: projectId },
          'Project'
        ]));
      }
    });

    socket.on('project:member-removed', (update: ProjectMemberChanged) => {
      if (update.projectId === projectId) {
        // console.log('Project member removed:', update);
        
        // Invalidate RTK Query cache
        dispatch(baseApi.util.invalidateTags([
          { type: 'Project', id: projectId },
          'Project'
        ]));
      }
    });

    // Cleanup
    return () => {
      socket.emit('project:unsubscribe', { projectId });
      socket.off('project:updated');
      socket.off('project:status-changed');
      socket.off('project:member-added');
      socket.off('project:member-removed');
    };
  }, [socket, isConnected, projectId, dispatch]);

  return { updates, setUpdates };
}
