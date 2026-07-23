/* eslint-disable @typescript-eslint/no-explicit-any */

'use client';

import { useEffect } from 'react';
import { useSocketContext } from '@/providers/socket-provider';
import { TaskUpdate, TaskAssignment } from '@/types/socket-types';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '@/lib/store';
import { baseApi } from '@/lib/api/baseApi';
import { store } from '@/lib/store';
import {
  updateSingleTaskInCache,
  updateTaskInCache,
  syncTaskLabelsInCache,
} from '@/lib/utils/RtkQueryTaskCacheUpdate';
import { tasksApi } from '@/lib/api/tasksApi';

export function useTaskSubscription(taskId: string | null) {
  const { socket, isConnected } = useSocketContext();
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    if (!socket || !isConnected || !taskId) return;

    // Subscribe to task-room on the server
    socket.emit('task:subscribe', { taskId });
    console.log('Subscribed to task');
    // socket.emit('task:subscribe', { taskId }, (response: { status: string; taskId: string }) => {
    //   console.log('Subscribed to task');
    // });

    // ──────────────────────────────────────────────────────────────
    // task:updated
    // Payload: { taskId, projectId, changes: string[], changeDetails: { [field]: { from, to } }, actor, timestamp }
    // This format is IDENTICAL to project:updated.
    // ──────────────────────────────────────────────────────────────
    const handleTaskUpdated = (update: TaskUpdate) => {
      if (String(update.taskId) !== String(taskId)) return;

      const state = store.getState() as any;

      let changesToApply: Record<string, any> = {};
      let skippedFieldsCount = 0;

      if (Array.isArray(update.changes) && update.changeDetails) {
        // Main path: changes = ["status"], changeDetails = { status: { from: "...", to: "..." } }
        const details = update.changeDetails;

        update.changes.forEach((field: string) => {
          if (details[field] && Object.prototype.hasOwnProperty.call(details[field], 'to')) {
            const newValue = details[field].to;

            // For relation fields (status, team, project, lead) the server sends
            // the human-readable name as the "to" value (not the full object).
            // We MUST skip those — applying a string where an object is expected
            // will corrupt the cache. The fallback invalidation below handles it.
            const isObjectField = ['status', 'team', 'project', 'lead'].includes(field);
            const isUUID = typeof newValue === 'string' && newValue.length > 20;

            if (isObjectField && typeof newValue === 'string' && !isUUID) {
              // e.g., status changed but we only have the display name "Review"
              // Skip — can't safely patch the status object in the cache.
              skippedFieldsCount++;
              return;
            }

            changesToApply[field] = newValue;

            // ── SPECIAL: labels ──────────────────────────────────
            // changeDetails.labels.to = [ "labelId1", ... ]
            // Also sync dedicated getActiveTaskLabels query cache.
            if (field === 'labels' && Array.isArray(newValue)) {
              // Build a stub activeLabels on the task object so the UI renders the right chips
              changesToApply['activeLabels'] = newValue.map((id: string) => ({ id }));
              syncTaskLabelsInCache(dispatch, state, taskId, newValue);
            }

            // ── SPECIAL: assignees ───────────────────────────────
            // changeDetails.assignees.to = [ "userId1", "userId2" ]
            // Convert to stub objects so the assignee avatars clear/appear immediately
            if (field === 'assignees' && Array.isArray(newValue)) {
              changesToApply['assignees'] = newValue.map((id: string) => ({ id }));
            }
          }
        });
      } else if (typeof update.changes === 'object' && update.changes !== null && !Array.isArray(update.changes)) {
        // Fallback: server sent a plain key-value map
        changesToApply = update.changes as any;
      }

      // Apply collected field patches to getTaskById and getAllTasks
      if (Object.keys(changesToApply).length > 0) {
        updateSingleTaskInCache(dispatch, taskId, changesToApply);
        updateTaskInCache(dispatch, state, { id: taskId, ...changesToApply });
      }

      // ALWAYS invalidate TaskActivityLog — server generates human-readable log text
      dispatch(baseApi.util.invalidateTags([{ type: 'TaskActivityLog', id: taskId }]));

      // FALLBACK: if we skipped any relational fields (e.g. "status" as a name),
      // invalidate the SingleTask tag so getTaskById re-fetches the full object.
      if (skippedFieldsCount > 0 || Object.keys(changesToApply).length === 0) {
        dispatch(baseApi.util.invalidateTags([{ type: 'SingleTask', id: taskId }]));
      }
    };
    socket.on('task:updated', handleTaskUpdated);

    // ──────────────────────────────────────────────────────────────
    // task:assigned — patch the assignees array directly
    // ──────────────────────────────────────────────────────────────
    const handleTaskAssigned = (update: TaskAssignment) => {
      if (String(update.taskId) !== String(taskId)) return;

      dispatch(
        tasksApi.util.updateQueryData('getTaskById', taskId, (draft: any) => {
          if (draft) {
            if (!draft.assignees) draft.assignees = [];
            const exists = draft.assignees.some((a: any) => String(a?.id || a) === update.userId);
            if (!exists) draft.assignees.push({ id: update.userId });
          }
        }) as any
      );

      dispatch(baseApi.util.invalidateTags([{ type: 'TaskActivityLog', id: taskId }]));
    };
    socket.on('task:assigned', handleTaskAssigned);

    // ──────────────────────────────────────────────────────────────
    // task:unassigned — remove from assignees array directly
    // ──────────────────────────────────────────────────────────────
    const handleTaskUnassigned = (update: TaskAssignment) => {
      if (String(update.taskId) !== String(taskId)) return;

      dispatch(
        tasksApi.util.updateQueryData('getTaskById', taskId, (draft: any) => {
          if (draft && draft.assignees) {
            const index = draft.assignees.findIndex(
              (a: any) => String(a?.id || a) === update.userId
            );
            if (index !== -1) draft.assignees.splice(index, 1);
          }
        }) as any
      );

      dispatch(baseApi.util.invalidateTags([{ type: 'TaskActivityLog', id: taskId }]));
    };
    socket.on('task:unassigned', handleTaskUnassigned);

    // Cleanup
    return () => {
      socket.emit('task:unsubscribe', { taskId });
      socket.off('task:updated', handleTaskUpdated);
      socket.off('task:assigned', handleTaskAssigned);
      socket.off('task:unassigned', handleTaskUnassigned);
    };
  }, [socket, isConnected, taskId, dispatch]);

  return null;
}
