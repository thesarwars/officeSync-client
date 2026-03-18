/* eslint-disable @typescript-eslint/no-explicit-any */

import { chatApi } from "../api/chatApi";
import { AppDispatch } from "@/lib/store";


export const updateGlobalUnreadCount = (dispatch: AppDispatch, amount: number) => {
  dispatch(
    chatApi.util.updateQueryData('getTotalUnreadCount', undefined, (draft) => {
      if (draft && typeof draft.totalUnreadCount === 'number') {
        draft.totalUnreadCount += amount;
      }
    })
  );
};


export const updateChatMessagesCache = (
  dispatch: AppDispatch,
  chatId: string,
  message: any
) => {
  const cacheKey = { id: chatId, params: { page: 1, limit: 40 } } as any;
  dispatch(
    chatApi.util.updateQueryData('getChatMessages', cacheKey, (draft: any) => {
      if (!draft) return;

      const messages = Array.isArray(draft) ? draft : (draft.messages || draft.data || []);
      
      const exists = messages.find((m: any) => m.id === message.id || (m.clientId && m.clientId === message.clientId));
      if (exists) {
        // Update existing message but preserve status arrays if incoming is empty/missing
        const preservedDeliveredTo = (Array.isArray(exists.deliveredTo) && exists.deliveredTo.length > 0) 
            ? exists.deliveredTo 
            : (Array.isArray(message.deliveredTo) && message.deliveredTo.length > 0) ? message.deliveredTo : exists.deliveredTo;
        
        const preservedReadBy = (Array.isArray(exists.readBy) && exists.readBy.length > 0) 
            ? exists.readBy 
            : (Array.isArray(message.readBy) && message.readBy.length > 0) ? message.readBy : exists.readBy;
        
        const preservedReadByInfo = (exists.readByInfo?.readByUsers?.length > 0) 
            ? exists.readByInfo 
            : (message.readByInfo?.readByUsers?.length > 0) ? message.readByInfo : exists.readByInfo;

        Object.assign(exists, message);
        
        if (preservedDeliveredTo) exists.deliveredTo = preservedDeliveredTo;
        if (preservedReadBy) exists.readBy = preservedReadBy;
        if (preservedReadByInfo) exists.readByInfo = preservedReadByInfo;
        
        return;
      }

      if (Array.isArray(draft)) {
        draft.push(message);
      } else if (draft.messages) {
        draft.messages.push(message);
      } else if (draft.data) {
        draft.data.push(message);
      }
    })
  );
};

export const updateSingleMessageInCache = (
  dispatch: AppDispatch,
  chatId: string,
  messageId: string,
  updates: any
) => {
  dispatch(
    chatApi.util.updateQueryData('getChatMessages', { id: chatId, params: { page: 1, limit: 40 } } as any, (draft: any) => {
      if (!draft) return;
      const messages = Array.isArray(draft) ? draft : (draft.messages || draft.data || []);
      const msg = messages.find((m: any) => m.id === messageId);
      if (msg) {
        Object.assign(msg, updates);
        msg.updatedAt = new Date().toISOString();
      }
    })
  );
};

export const removeMessageFromCache = (
  dispatch: AppDispatch,
  chatId: string,
  messageId: string
) => {
  // Use simple { id: chatId } to match serializeQueryArgs SSOT
  dispatch(
    chatApi.util.updateQueryData('getChatMessages', { id: chatId } as any, (draft: any) => {
      if (!draft) return;
      
      const messages = Array.isArray(draft) ? draft : (draft.messages || draft.data || []);
      const index = messages.findIndex((m: any) => 
        m.id === messageId || (m.clientId && m.clientId === messageId)
      );

      if (index !== -1) {
        if (Array.isArray(draft)) {
          draft.splice(index, 1);
        } else if (draft.messages) {
          draft.messages.splice(index, 1);
        } else if (draft.data) {
          draft.data.splice(index, 1);
        }
      }
    })
  );
};

export const updateMessageStatusInCache = (
  dispatch: AppDispatch,
  chatId: string,
  receiptData: { 
    messageId: string; 
    userId: string; 
    type: 'delivered' | 'read'; 
    displayName?: string; 
    isReadByAll?: boolean;
    payload?: any; // Robustness for nested data
  }
) => {
  // Robust data extraction
  const data = {
    messageId: receiptData.messageId || receiptData.payload?.messageId,
    userId: receiptData.userId || receiptData.payload?.userId,
    displayName: receiptData.displayName || receiptData.payload?.displayName,
    isReadByAll: receiptData.isReadByAll ?? receiptData.payload?.isReadByAll,
    type: receiptData.type
  };

  if (!data.messageId || !data.userId) return;

  dispatch(
    chatApi.util.updateQueryData('getChatMessages', { id: chatId, params: { page: 1, limit: 40 } } as any, (draft: any) => {
      if (!draft) return;
      const messages = Array.isArray(draft) ? draft : (draft.messages || draft.data || []);
      
      if (data.type === 'delivered') {
        const msg = messages.find((m: any) => m.id === data.messageId);
        if (msg) {
          if (!msg.deliveredTo) msg.deliveredTo = [];
          if (!msg.deliveredTo.includes(data.userId)) {
            msg.deliveredTo.push(data.userId);
            msg.updatedAt = new Date().toISOString();
          }
        }
      } else if (data.type === 'read') {
        const readIndex = messages.findIndex((m: any) => m.id === data.messageId);
        if (readIndex === -1) return;

        // Optimized backward loop for 1000+ messages
        for (let i = readIndex; i >= 0; i--) {
          const msg = messages[i];
          if (!msg) continue;

          // Final isReadByAll state for this iteration
          const isReadByAll = data.isReadByAll ?? true;

          // Early exit: If this user already read this message 
          // AND the 'isReadByAll' state matches, we can stop iterating.
          if (msg.readBy?.includes(data.userId) && (!isReadByAll || msg.readByInfo?.isReadByAll)) {
            break;
          }

          let changed = false;
          
          if (!msg.readBy) msg.readBy = [];
          if (!msg.readBy.includes(data.userId)) {
            msg.readBy.push(data.userId);
            changed = true;
          }

          if (!msg.readByInfo) {
            msg.readByInfo = { readByUsers: [], isReadByAll: false };
          }

          const alreadyInInfo = msg.readByInfo.readByUsers?.some((u: any) => u.id === data.userId);
          if (!alreadyInInfo) {
            if (!msg.readByInfo.readByUsers) msg.readByInfo.readByUsers = [];
            msg.readByInfo.readByUsers.push({ 
              id: data.userId, 
              displayName: data.displayName 
            });
            changed = true;
          }

          // Update 'isReadByAll' status
          if (isReadByAll && !msg.readByInfo.isReadByAll) {
            msg.readByInfo.isReadByAll = true;
            changed = true;
          } else if (msg.id === data.messageId && typeof data.isReadByAll === 'boolean') {
            if (msg.readByInfo.isReadByAll !== data.isReadByAll) {
              msg.readByInfo.isReadByAll = data.isReadByAll;
              changed = true;
            }
          }

          if (changed) {
            msg.updatedAt = new Date().toISOString();
          }
        }
      }
    })
  );
};

export const updateMessageMetadataInCache = (
  dispatch: AppDispatch,
  chatId: string,
  clientId: string,
  metadataUpdates: any
) => {
  dispatch(
    chatApi.util.updateQueryData('getChatMessages', { id: chatId } as any, (draft: any) => {
      if (!draft) return;
      const messages = Array.isArray(draft) ? draft : (draft.messages || draft.data || []);
      const msg = messages.find((m: any) => m.clientId === clientId);
      if (msg) {
        if (!msg.metadata) msg.metadata = {};
        
        Object.keys(metadataUpdates).forEach(key => {
          const update = metadataUpdates[key];
          if (typeof update === 'function') {
            msg.metadata[key] = update(msg.metadata[key]);
          } else {
            msg.metadata[key] = update;
          }
        });
        
        msg.updatedAt = new Date().toISOString();
      }
    })
  );
};

export const updateSpecificChatCache = (
  dispatch: AppDispatch,
  chatId: string, 
  newMessage: any, 
  isFromMe?: boolean, 
  isActive?: boolean
) => {
  dispatch(
    chatApi.util.updateQueryData('getChatById', chatId, (draft) => {

      if (draft) {
        
      
        draft.lastMessage = {
          id: newMessage.id,
          body: newMessage.preview || " ",
          senderId: newMessage.senderId,
          senderName: newMessage.senderName || 'Unknown User',
          createdAt: newMessage.createdAt,
        };

     
        draft.updatedAt = newMessage.createdAt;

      
        if (!isActive && !isFromMe) {
          draft.unreadCount = (draft.unreadCount || 0) + 1;
        }
      }
    })
  );
};