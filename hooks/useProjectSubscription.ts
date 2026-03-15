/* eslint-disable @typescript-eslint/no-explicit-any */

'use client';

import { useEffect, useState } from 'react';
import { useSocketContext } from '@/providers/socket-provider';
import { ProjectUpdate,  ProjectMemberChanged } from '@/types/socket-types';
import { useDispatch } from 'react-redux';
import { baseApi } from '@/lib/api/baseApi';
import { updateProjectInCache, updateSingleProjectInCache, addMemberToProjectInCache, removeMemberFromProjectInCache, addTimelineEventToCache } from '@/lib/utils/RtkQueryProjectCacheUpdate';
import { store } from '@/lib/store';

export function useProjectSubscription(projectId: string | null) {
  const { socket, isConnected } = useSocketContext();
  const [updates, setUpdates] = useState<ProjectUpdate[]>([]);
  const dispatch = useDispatch();

  useEffect(() => {
    if (!socket || !isConnected || !projectId) return;

    // Subscribe to project updates
    socket.emit('project:subscribe', { projectId });
    console.log('Subscribed to project');

    // Listen for project updates
    socket.on('project:updated', (update: ProjectUpdate) => {
      if (String(update.projectId) === String(projectId)) {
        // console.log('Real-time Project Update Received for current project:', update);
        setUpdates((prev) => [update, ...prev]);
        
        // Manual Cache Update instead of full refetch
        const state = store.getState();
        
        // Extract the actual new values from changeDetails if present
        let changesToApply: Record<string, any> = {};
        let skippedFieldsCount = 0;
        
        if (Array.isArray(update.changes) && update.changeDetails) {
          const details = update.changeDetails;
          update.changes.forEach((field: string) => {
            if (details[field] && Object.prototype.hasOwnProperty.call(details[field], 'to')) {
              const newValue = details[field].to;
              
              // HEURISTIC: If the field is an object-type (status, team, lead), 
              // we only want to update if newValue is an ID (UUID-like) or an object.
              const isObjectField = ['status', 'team', 'lead'].includes(field);
              const isUUID = typeof newValue === 'string' && newValue.length > 20;

              if (isObjectField && typeof newValue === 'string' && !isUUID) {
                // This is likely a descriptive name, skip manual update for this field
                skippedFieldsCount++;
                return;
              }

              changesToApply[field] = newValue;
            }
          });
        } else if (typeof update.changes === 'object' && update.changes !== null) {
          changesToApply = update.changes;
        }

        const fields = Array.isArray(update.changes) ? update.changes : Object.keys(update.changes || {});
        const hasAppliedChanges = Object.keys(changesToApply).length > 0;
        if (hasAppliedChanges) {
          updateSingleProjectInCache(dispatch, projectId!, changesToApply);
          updateProjectInCache(dispatch, state, { id: projectId, ...changesToApply });
        }

        // Try to resolve a better actor name from state if it's the current user
        let actorToUse = typeof update.updatedBy === 'object' ? update.updatedBy : { id: update.updatedBy, displayName: 'Member' };
        if (typeof update.updatedBy === 'string') {
          const authUser = (state as any).user?.user;
          if (authUser && String(authUser.id) === String(update.updatedBy)) {
            actorToUse = authUser;
          }
        }

        // Invalidate Activity Log to get rich server-side text
        dispatch(baseApi.util.invalidateTags([{ type: "ProjectActivityLog", id: projectId! }]));

        // Update Timeline
        addTimelineEventToCache(dispatch, state as any, projectId!, {
          id: `socket-timeline-${update.timestamp}-${Math.random()}`,
          eventType: "project.update",
          timestamp: update.timestamp,
          update: {
            id: `socket-update-${update.timestamp}-${Math.random()}`,
            projectId: projectId!,
            body: `Updated ${fields.join(', ')}`,
            author: actorToUse,
            createdAt: update.timestamp,
            updateType: { id: 'update', name: 'Update', icon: 'update', color: '#3b82f6' }
          }
        });

        // --- FALLBACK STRATEGY ---
        // If we have skipped fields or no changes were applied manually to the project object, 
        // we MUST invalidate the SingleProject tag to ensure it eventually updates via refetch.
        if (skippedFieldsCount > 0 || !hasAppliedChanges) {
          dispatch(baseApi.util.invalidateTags([{ type: "SingleProject", id: projectId! }]));
        }
      } else {
        console.log('Received project update for different project:', { received: update.projectId, current: projectId });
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
        // Manual cache update for single project
        addMemberToProjectInCache(dispatch, projectId, update.userId);

      

        // Invalidate Activity Log
        dispatch(baseApi.util.invalidateTags([{ type: "ProjectActivityLog", id: projectId! }]));
      }
    });

    socket.on('project:member-removed', (update: ProjectMemberChanged) => {
      if (update.projectId === projectId) {
        // Manual cache update for single project
        removeMemberFromProjectInCache(dispatch, projectId, update.userId);

    

        // Invalidate Activity Log
        dispatch(baseApi.util.invalidateTags([{ type: "ProjectActivityLog", id: projectId! }]));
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
