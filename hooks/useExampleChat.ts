// 'use client';
// import { useEffect, useState, useCallback, useRef } from 'react';
// import { useSocketContext } from '@/providers/socket-provider';
// import { toast } from 'sonner';
// interface MessageResponseDto {
//  id: string;
//  chatId: string;
//  senderId: string;
//  sender: {
//  id: string;
//  displayName: string;
//  email: string;
//  avatarUrl: string | null;
//  };
//  body: string;
//  attachments: string[];
//  deliveredTo: string[];
//  readBy: string[];
//  readByInfo: {
//  readByUsers: Array<{ id: string; displayName: string }>;
//  isReadByAll: boolean;
//  };
//  clientId?: string | null;
//  replyToMessageId?: string | null;
//  replyTo?: MessageResponseDto | null;
//  isEdited: boolean;
//  editedAt: string | null;
//  metadata?: any;
//  createdAt: string;
//  updatedAt: string;
// }
// interface TypingUser {
//  userId: string;
//  displayName: string;
// }
// export function useChat(chatId: string | null, currentUserId: string) {
//  const { socket, isConnected } = useSocketContext();
//  const [messages, setMessages] = useState<MessageResponseDto[]>([]);
//  const [typingUsers, setTypingUsers] = useState<TypingUser[]>([]);
//  const [isSubscribed, setIsSubscribed] = useState(false);
//  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
//  // Subscribe to chat room
//  useEffect(() => {
//  if (!socket || !isConnected || !chatId) return;
//  socket.emit('chat:subscribe', { chatId }, (response) => {
//  if (response.status === 'subscribed') {
//  console.log('Subscribed to chat:', chatId);
//  setIsSubscribed(true);
//  } else if (response.error) {
//  toast.error('Failed to join chat', { description: response.error });
//  }
//  });
//  // Notify that chat window is open (disables push notifications)
//  socket.emit('chat:window:open', { chatId });
//  return () => {
//  socket.emit('chat:unsubscribe', { chatId });
//  socket.emit('chat:window:close', { chatId });
//  setIsSubscribed(false);
//  };
//  }, [socket, isConnected, chatId]);
//  // Listen for new messages
//  useEffect(() => {
//  if (!socket || !isConnected || !chatId) return;
//  const handleNewMessage = (message: MessageResponseDto) => {
//  if (message.chatId === chatId) {
//  setMessages((prev) => {
//  // Avoid duplicates
//  if (prev.some((m) => m.id === message.id)) {
//  return prev;
//  }
//  return [...prev, message];
//  });
//  // Auto-scroll to bottom (implement in component)
//  // Show toast for other users' messages
//  if (message.senderId !== currentUserId) {
//  toast.info(`${message.sender.displayName}`, {
//  description: message.body.substring(0, 50) + (message.body.length > 50 ? '...' : ''),
//  });
//  }
//  }
//  };
//  const handleMessageUpdated = (message: MessageResponseDto) => {
//  if (message.chatId === chatId) {
//  setMessages((prev) =>
//  prev.map((m) => (m.id === message.id ? message : m))
//  );
//  }
//  };
//  const handleMessageDeleted = ({ messageId }: { messageId: string }) => {
//  setMessages((prev) => prev.filter((m) => m.id !== messageId));
//  };
//  const handleTyping = (data: { chatId: string; userId: string; displayName: string; isTyping: boolean }) => {
//  if (data.chatId === chatId && data.userId !== currentUserId) {
//  setTypingUsers((prev) => {
//  if (data.isTyping) {
//  // Add user to typing list
//  if (!prev.some((u) => u.userId === data.userId)) {
//  return [...prev, { userId: data.userId, displayName: data.displayName }];
//  }
//  return prev;
//  } else {
//  // Remove user from typing list
//  return prev.filter((u) => u.userId !== data.userId);
//  }
//  });
//  // Auto-remove after 4 seconds
//  setTimeout(() => {
//  setTypingUsers((prev) => prev.filter((u) => u.userId !== data.userId));
//  }, 4000);
//  }
//  };
//  const handleReadReceipt = ({ messageId, userId }: { messageId: string; userId: string; readAt: string }) => {
//  setMessages((prev) =>
//  prev.map((m) => {
//  if (m.id === messageId) {
//  return {
//  ...m,
//  readBy: [...(m.readBy || []), userId],
//  readByInfo: {
//  ...m.readByInfo,
//  readByUsers: [...m.readByInfo.readByUsers, { id: userId, displayName: 'User' }], // Fetch name from API if needed
//  },
//  };
//  }
//  return m;
//  })
//  );
//  };
//  socket.on('chat:message:new', handleNewMessage);
//  socket.on('chat:message:updated', handleMessageUpdated);
//  socket.on('chat:message:deleted', handleMessageDeleted);
//  socket.on('chat:typing', handleTyping);
//  socket.on('chat:read-receipt', handleReadReceipt);
//  return () => {
//  socket.off('chat:message:new', handleNewMessage);
//  socket.off('chat:message:updated', handleMessageUpdated);
//  socket.off('chat:message:deleted', handleMessageDeleted);
//  socket.off('chat:typing', handleTyping);
//  socket.off('chat:read-receipt', handleReadReceipt);
//  };
//  }, [socket, isConnected, chatId, currentUserId]);
//  // Send message via WebSocket
//  const sendMessage = useCallback(
//  async (body: string, attachments: string[] = [], replyToMessageId?: string) => {
//  if (!socket || !isConnected || !chatId) {
//  toast.error('Cannot send message', { description: 'Not connected to chat' });
//  return;
//  }
//  const clientId = `${currentUserId}-${Date.now()}-${Math.random()}`;
//  socket.emit(
//  'chat:message',
//  {
//  chatId,
//  message: {
//  body,
//  attachments,
//  replyToMessageId,
//  clientId,
//  },
//  },
//  (response) => {
//  if (response.status === 'ok' && response.message) {
//  // Message sent successfully
//  // It will appear via chat:message:new event
//  console.log('Message sent:', response.message.id);
//  } else if (response.error) {
//  toast.error('Failed to send message', { description: response.error });
//  }
//  }
//  );
//  },
//  [socket, isConnected, chatId, currentUserId]
//  );
//  // Start typing indicator
//  const startTyping = useCallback(() => {
//  if (!socket || !isConnected || !chatId) return;
//  // Clear existing timeout
//  if (typingTimeoutRef.current) {
//  clearTimeout(typingTimeoutRef.current);
//  }
//  socket.emit('chat:typing:start', { chatId });
//  // Auto-stop after 3 seconds
//  typingTimeoutRef.current = setTimeout(() => {
//  socket.emit('chat:typing:stop', { chatId });
//  }, 3000);
//  }, [socket, isConnected, chatId]);
//  // Stop typing indicator
//  const stopTyping = useCallback(() => {
//  if (!socket || !isConnected || !chatId) return;
//  if (typingTimeoutRef.current) {
//  clearTimeout(typingTimeoutRef.current);
//  typingTimeoutRef.current = null;
//  }
//  socket.emit('chat:typing:stop', { chatId });
//  }, [socket, isConnected, chatId]);
//  // Mark message as read
//  const markAsRead = useCallback(
//  (messageId: string) => {
//  if (!socket || !isConnected || !chatId) return;
//  socket.emit('chat:read', { chatId, messageId });
//  },
//  [socket, isConnected, chatId]
//  );
//  return {
//  messages,
//  setMessages, // For loading initial messages from REST API
//  typingUsers,
//  isSubscribed,
//  sendMessage,
//  startTyping,
//  stopTyping,
//  markAsRead,
//  };
// }
