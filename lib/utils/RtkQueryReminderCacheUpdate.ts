/* eslint-disable @typescript-eslint/no-explicit-any */
import { remindersApi } from "@/lib/api/remindersApi";
import { IReminder, ReminderStatus } from "@/types/reminderTypes";
import { AppDispatch, RootState } from "@/lib/store";

/**
 * Utility to manually update the RTK Query cache for reminders.
 * This helps avoid broad tag invalidation and ensures a smoother UI.
 */

export const addReminderToCache = (
  dispatch: AppDispatch,
  state: RootState,
  reminder: IReminder
) => {
  const status = reminder.status || "scheduled";

  // Update getReminders list for the specific status
  dispatch(
    remindersApi.util.updateQueryData(
      "getReminders",
    
      { status } as any,
      (draft) => {
        if (!Array.isArray(draft)) return;
        
        // Prevent duplicate entries
        const exists = draft.some((item) => item.id === reminder.id);
        if (!exists) {
            draft.unshift(reminder);
            // Re-sort by triggerAt or createdAt if needed
            draft.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        }
      }
    )
  );

  // Also update common "all" list if it exists (no params)
  dispatch(
    remindersApi.util.updateQueryData(
      "getReminders",
      undefined,
      (draft) => {
        if (!Array.isArray(draft)) return;
        const exists = draft.some((item) => item.id === reminder.id);
        if (!exists) {
            draft.unshift(reminder);
            draft.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        }
      }
    )
  );
};

export const updateReminderInCache = (
  dispatch: AppDispatch,
  state: RootState,
  reminderId: string,
  updates: Partial<IReminder>
) => {
  // We need to look through all statuses since a status change might move an item between queries
  const statuses: (ReminderStatus | undefined)[] = ["scheduled", "skipped", "completed", "canceled", undefined];

  statuses.forEach((status) => {
    dispatch(
      remindersApi.util.updateQueryData(
        "getReminders",
        (status ? { status } : undefined) as any,
        (draft) => {
          if (!Array.isArray(draft)) return;
          
          const index = draft.findIndex((item) => item.id === reminderId);
          if (index !== -1) {
              const currentReminder = draft[index];
              const updatedReminder = { ...currentReminder, ...updates };

              // If status changed, it might need to be removed from this list
              if (updates.status && updates.status !== currentReminder.status && status !== undefined) {
                  draft.splice(index, 1);
                  // And added to the new status list (this is handled by the overall loop or separate calls)
                  // But wait, the loop will hit the new status too. 
                  // Actually, it's safer to just remove it here and we'll "add" it to the correct list if it matches.
              } else {
                  draft[index] = updatedReminder;
              }
          } else if (updates.status === status && status !== undefined) {
              // If it's not here but it NOW matches this status, we might need a full object to add it.
              // In mutations, we usually have the full updated object from the response.
          }
        }
      )
    );
  });

  // Update getReminderById
  dispatch(
    remindersApi.util.updateQueryData("getReminderById", reminderId, (draft) => {
      if (draft) {
        Object.assign(draft, updates);
      }
    })
  );
};

export const moveReminderInCache = (
    dispatch: AppDispatch,
    state: RootState,
    oldStatus: ReminderStatus | undefined,
    newStatus: ReminderStatus,
    updatedReminder: IReminder
) => {
    // Remove from old status list
    dispatch(
        remindersApi.util.updateQueryData(
            "getReminders",
          
            (oldStatus ? { status: oldStatus } : undefined) as any,
            (draft) => {
                if (!Array.isArray(draft)) return;
                const index = draft.findIndex(r => r.id === updatedReminder.id);
                if (index !== -1) draft.splice(index, 1);
            }
        )
    );

    // Add to new status list
    dispatch(
        remindersApi.util.updateQueryData(
            "getReminders",
    
            { status: newStatus } as any,
            (draft) => {
                if (!Array.isArray(draft)) return;
                const exists = draft.some(r => r.id === updatedReminder.id);
                if (!exists) {
                    draft.unshift(updatedReminder);
                    draft.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
                } else {
                    const index = draft.findIndex(r => r.id === updatedReminder.id);
                    draft[index] = updatedReminder;
                }
            }
        )
    );

    // Update 'all' list (undefined)
    dispatch(
        remindersApi.util.updateQueryData(
            "getReminders",
            undefined,
            (draft) => {
                if (!Array.isArray(draft)) return;
                const index = draft.findIndex(r => r.id === updatedReminder.id);
                if (index !== -1) {
                    draft[index] = updatedReminder;
                } else {
                    draft.unshift(updatedReminder);
                    draft.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
                }
            }
        )
    );
};

export const removeReminderFromCache = (
  dispatch: AppDispatch,
  state: RootState,
  reminderId: string
) => {
  const statuses: (ReminderStatus | undefined)[] = ["scheduled", "skipped", "completed", "canceled", undefined];

  statuses.forEach((status) => {
    dispatch(
      remindersApi.util.updateQueryData(
        "getReminders",
        (status ? { status } : undefined) as any,
        (draft) => {
          if (!Array.isArray(draft)) return;
          const index = draft.findIndex((item) => item.id === reminderId);
          if (index !== -1) draft.splice(index, 1);
        }
      )
    );
  });
};
