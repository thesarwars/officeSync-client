/* eslint-disable @typescript-eslint/no-explicit-any */
import { emailApi } from "../api/emailApi";
import { AppDispatch, RootState } from "@/lib/store";

/**
 * Helper to check if an email matches the given query arguments.
 */
const matchesEmailFilters = (email: any, args: any) => {
  if (!args) return true;

  // 1. Folder Check
  if (args.folder) {
      const emailFolder = email.folder || 'inbox'; // Fallback to inbox if not specified
      if (emailFolder !== args.folder) return false;
  }

  // 2. Search Check
  if (args.search && args.search.trim() !== "") {
    const term = args.search.toLowerCase();
    const subject = (email.subject || "").toLowerCase();
    const fromName = (email.from?.emailAddress?.name || "").toLowerCase();
    const fromAddr = (email.from?.emailAddress?.address || "").toLowerCase();
    if (!subject.includes(term) && !fromName.includes(term) && !fromAddr.includes(term)) return false;
  }

  // 3. Unread Only Check
  if (args.unreadOnly === true && email.isRead === true) return false;

  return true;
};

/**
 * Manually adds a new email to the RTK Query cache.
 * We prepend to entries where skip is 0 (Page 1).
 */
export const addEmailToCache = (
  dispatch: AppDispatch,
  state: RootState,
  newEmail: any
) => {
  const queries = state.baseApi.queries;
  const endpointName = "listEmailMessages";

  Object.keys(queries).forEach((key) => {
    if (key.startsWith(`${endpointName}(`)) {
      const queryItem = queries[key];
      const originalArgs = queryItem?.originalArgs as any;

      // Only add to "Page 1" (skip === 0 or undefined).
      // We also check filters.
      if ((!originalArgs?.skip || originalArgs?.skip === 0) && matchesEmailFilters(newEmail, originalArgs)) {
        dispatch(
          emailApi.util.updateQueryData(endpointName, originalArgs, (draft: any) => {
            if (!draft || !draft.messages) return;
            
            const exists = draft.messages.some((m: any) => m.id === newEmail.id);
            if (!exists) {
              draft.messages.unshift(newEmail);
              if (typeof draft.totalCount === 'number') draft.totalCount += 1;
            }
          })
        );
      } else if (matchesEmailFilters(newEmail, originalArgs)) {
        // If it's Page 2+, we still increment totalCount so the scroll doesn't break,
        // but we don't unshift to avoid showing it in the middle of the list.
         dispatch(
          emailApi.util.updateQueryData(endpointName, originalArgs, (draft: any) => {
            if (!draft) return;
            if (typeof draft.totalCount === 'number') draft.totalCount += 1;
          })
        );
      }
    }
  });

  // Also update total unread count if applicable
  if (!newEmail.isRead && (!newEmail.folder || newEmail.folder === 'inbox')) {
    updateUnreadCountCache(dispatch, 1);
  }
};

/**
 * Manually updates an email in all active listEmailMessages cache entries.
 */
export const updateEmailInCache = (
  dispatch: AppDispatch,
  state: RootState,
  updatedEmail: any
) => {
  const queries = state.baseApi.queries;
  const endpointName = "listEmailMessages";

  Object.keys(queries).forEach((key) => {
    if (key.startsWith(`${endpointName}(`)) {
      const queryItem = queries[key];
      const originalArgs = queryItem?.originalArgs as any;

      dispatch(
        emailApi.util.updateQueryData(endpointName, originalArgs, (draft: any) => {
          if (!draft || !draft.messages) return;
          
          const index = draft.messages.findIndex((m: any) => m.id === updatedEmail.id);
          const stillMatches = matchesEmailFilters(updatedEmail, originalArgs);

          if (index !== -1) {
            if (stillMatches) {
              Object.assign(draft.messages[index], updatedEmail);
            } else {
              // No longer matches filters (e.g. marked read while unreadOnly is active)
              draft.messages.splice(index, 1);
              if (typeof draft.totalCount === 'number') draft.totalCount = Math.max(0, draft.totalCount - 1);
            }
          } else if (stillMatches && (!originalArgs.skip || originalArgs.skip === 0)) {
            // New match, add to Page 1
            draft.messages.unshift(updatedEmail);
            if (typeof draft.totalCount === 'number') draft.totalCount += 1;
          }
        })
      );
    }
  });
};

/**
 * Alias for sendEmail mutation.
 */
export const sendEmailToCache = (dispatch: AppDispatch, state: RootState, newEmail: any) => {
  addEmailToCache(dispatch, state, newEmail);
};

/**
 * Alias for reply mutation.
 */
export const addReplyToEmailCache = (dispatch: AppDispatch, state: RootState, newEmail: any) => {
  addEmailToCache(dispatch, state, newEmail);
};

/**
 * Alias for mark as read.
 */
export const updateMarkEmailAsReadCache = (dispatch: AppDispatch, state: RootState, emailId: string) => {
  updateEmailInCache(dispatch, state, { id: emailId, isRead: true });
  updateUnreadCountCache(dispatch, -1);
};

/**
 * Alias for mark as unread.
 */
export const updateMarkEmailAsUnreadCache = (dispatch: AppDispatch, state: RootState, emailId: string) => {
  updateEmailInCache(dispatch, state, { id: emailId, isRead: false });
  updateUnreadCountCache(dispatch, 1);
};

/**
 * Manually updates the total unread count across all relevant cache entries.
 */
export const updateUnreadCountCache = (dispatch: AppDispatch, increment: number) => {
  dispatch(
    emailApi.util.updateQueryData("emailUnreadCount", undefined, (draft: any) => {
      if (!draft) return;
      // API returns { unreadcount: number }
      if (typeof draft.unreadcount === 'number') {
        draft.unreadcount = Math.max(0, draft.unreadcount + increment);
      } else if (typeof draft.unreadCount === 'number') {
        draft.unreadCount = Math.max(0, draft.unreadCount + increment);
      } else if (typeof draft.count === 'number') {
        draft.count = Math.max(0, draft.count + increment);
      }
    })
  );
};

/**
 * Manually adds a new message to the conversation cache.
 */
export const addMessageToConversationCache = (
  dispatch: AppDispatch,
  newMessage: any
) => {
  const conversationId = newMessage.conversationId;
  if (!conversationId) return;

  dispatch(
    emailApi.util.updateQueryData("getEmailConversation", conversationId, (draft: any) => {
      // Handle the case where the draft might be the array itself or a response object
      let messages = draft;
      if (draft && draft.messages && Array.isArray(draft.messages)) {
        messages = draft.messages;
      }
      
      if (!Array.isArray(messages)) return;
      
      const exists = messages.some((m: any) => m.id === newMessage.id);
      if (!exists) {
        messages.push(newMessage);
        // Ensure chronological order (oldest first for threads)
        messages.sort((a: any, b: any) => 
          new Date(a.receivedDateTime).getTime() - new Date(b.receivedDateTime).getTime()
        );
      }
    })
  );
};

/**
 * Manually updates a specific message within the conversation cache.
 */
export const updateMessageInConversationCache = (
  dispatch: AppDispatch,
  updatedMessage: any
) => {
  const conversationId = updatedMessage.conversationId;
  if (!conversationId) return;

  dispatch(
    emailApi.util.updateQueryData("getEmailConversation", conversationId, (draft: any) => {
      let messages = draft;
      if (draft && draft.messages && Array.isArray(draft.messages)) {
        messages = draft.messages;
      }

      if (!Array.isArray(messages)) return;

      const index = messages.findIndex((m: any) => m.id === updatedMessage.id);
      if (index !== -1) {
        messages[index] = { ...messages[index], ...updatedMessage };
      }
    })
  );
};
