/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState, useCallback, useMemo } from 'react';
import { useSocketContext } from '@/providers/socket-provider';
import { useChat } from '@/hooks/useChat';
import { useUploadFileMutation as useFileApiUploadMutation } from '@/lib/api/fileApi';
import { MessageResponse } from '@/types/chatType/messageType';
import { toast } from 'sonner';

export function useChatActions(chatId: string, currentUserId: string) {
    const { socket, isConnected } = useSocketContext();
    const chatBase = useChat({ chatId, currentUserId, socket, isConnected });
    const {
        sendMessage,
        finalizeMessage,
        updateMessageMetadata,
        editMessage,
        deleteMessage,
        removeMessage,
        allMessagesRef,
        getFileFromRegistry
    } = chatBase;

    const [uploadFile] = useFileApiUploadMutation();

    const [replyingTo, setReplyingTo] = useState<MessageResponse | null>(null);
    const [editingMessage, setEditingMessage] = useState<MessageResponse | null>(null);
    const [isSending, setIsSending] = useState(false);

    const cancelReply = useCallback(() => setReplyingTo(null), []);
    const cancelEdit = useCallback(() => setEditingMessage(null), []);

    const handleSendMessage = useCallback(async (text: string, files: File[]) => {
        if (editingMessage) {
            setIsSending(true);
            try {
                let attachmentIds: string[] = [];
                if (files?.length > 0) {
                    const uploadPromises = files.map(file => {
                        const formData = new FormData();
                        formData.append('file', file);
                        return uploadFile(formData).unwrap();
                    });
                    const responses = await Promise.all(uploadPromises);
                    attachmentIds = responses?.map((res: any) => res?.data?.id || res?.fileId || "");
                }

                const messageId = editingMessage?.id;
                setEditingMessage(null);

                const result = await editMessage(messageId, text, attachmentIds?.length > 0 ? attachmentIds : undefined);
                if (result) {
                    console.log("[useChatActions] Edit failed, message was rolled back");
                }
            } catch (error) {
                console.error("Failed to edit message:", error);
            } finally {
                setIsSending(false);
            }
            return;
        }

        const clientId = await sendMessage(text, files, replyingTo?.id || undefined);
        if (!clientId) return;

        setReplyingTo(null);

        if (files.length > 0) {
            const uploadResults: string[] = [];
            let hasFailures = false;

            const uploadPromises = files.map(async (file, index) => {
                const tempId = `pending-${clientId}-${index}`;
                try {
                    const formData = new FormData();
                    formData.append('file', file);
                    
                    const res = await uploadFile(formData).unwrap();
                    const fileId = res.data?.id || res?.fileId;
                    
                    if (fileId) {
                        uploadResults[index] = fileId;
                        updateMessageMetadata(clientId, {
                            uploadingFiles: (prev: any[]) => 
                                Array.isArray(prev) ? prev.map((f) => f.id === tempId ? { ...f, status: 'uploaded', fileId } : f) : prev
                        });
                    } else {
                        hasFailures = true;
                        updateMessageMetadata(clientId, {
                            uploadingFiles: (prev: any[]) => 
                                Array.isArray(prev) ? prev?.map((f) => f?.id === tempId ? { ...f, status: 'failed' } : f) : prev
                        });
                    }
                } catch (error) {
                    console.error("Failed to upload file:", error);
                    hasFailures = true;
                    updateMessageMetadata(clientId, {
                        uploadingFiles: (prev: any[]) => 
                            Array.isArray(prev) ? prev?.map((f) => f?.id === tempId ? { ...f, status: 'failed' } : f) : prev
                    });
                }
            });

            await Promise.all(uploadPromises);

            if (!hasFailures) {
                finalizeMessage(clientId, uploadResults.filter(Boolean));
            } else {
                toast.error("Some files failed to upload. Please retry to send message or remove this message.");
            }
        }
    }, [editingMessage, editMessage, sendMessage, replyingTo, uploadFile, updateMessageMetadata, finalizeMessage]);

    const handleRetryUpload = useCallback(async (clientId: string) => {
        const msg = allMessagesRef.current.find((m: any) => m.clientId === clientId);
        if (!msg) return;

        const failedFiles = msg.metadata?.uploadingFiles?.filter((f: any) => f.status === 'failed') || [];
        
        if (msg.metadata?.failed && failedFiles.length === 0) {
            updateMessageMetadata(clientId, { failed: false });
            finalizeMessage(clientId, []);
            return;
        }

        if (failedFiles.length === 0) return;

        const results = await Promise.all(failedFiles.map(async (fileData: any) => {
            const tempId = fileData.id;
            const file = getFileFromRegistry(tempId);
            
            if (!file) {
                console.error("File object missing for retry");
                return { tempId, success: false };
            }

            try {
                updateMessageMetadata(clientId, {
                    uploadingFiles: (prev: any[]) => 
                        prev.map((f) => f.id === tempId ? { ...f, status: 'uploading' } : f)
                });

                const formData = new FormData();
                formData.append('file', file);
                
                const res = await uploadFile(formData).unwrap();
                const fileId = res.data?.id || res?.fileId;

                if (fileId) {
                    updateMessageMetadata(clientId, {
                        uploadingFiles: (prev: any[]) => 
                            prev.map((f) => f.id === tempId ? { ...f, status: 'uploaded', fileId } : f)
                    });
                    return { tempId, success: true, fileId };
                } 
                
                updateMessageMetadata(clientId, {
                    uploadingFiles: (prev: any[]) => 
                        prev.map((f) => f.id === tempId ? { ...f, status: 'failed' } : f)
                });
                return { tempId, success: false };
            } catch (error) {
                console.error("Retry upload failed:", error);
                updateMessageMetadata(clientId, {
                    uploadingFiles: (prev: any[]) => 
                        prev.map((f) => f.id === tempId ? { ...f, status: 'failed' } : f)
                });
                return { tempId, success: false };
            }
        }));

        const currentMsg = allMessagesRef.current.find((m: any) => m.clientId === clientId);
        if (!currentMsg) return;

        const allFilesMetadata = currentMsg.metadata?.uploadingFiles || [];
        const allUploadedFileIds: string[] = [];
        let stillHasFailures = false;

        allFilesMetadata.forEach((f: any) => {
            const retryResult = results.find(r => r.tempId === f.id);
            if (retryResult) {
                if (retryResult.success && retryResult.fileId) {
                    allUploadedFileIds.push(retryResult.fileId);
                } else {
                    stillHasFailures = true;
                }
            } else if (f.status === 'uploaded' && f.fileId) {
                allUploadedFileIds.push(f.fileId);
            } else if (f.status === 'failed') {
                stillHasFailures = true;
            } else if (f.status === 'uploading') {
                stillHasFailures = true; 
            }
        });

        if (!stillHasFailures && allUploadedFileIds.length === allFilesMetadata.length) {
            finalizeMessage(clientId, allUploadedFileIds);
        } else if (stillHasFailures) {
            toast.error("Some files still failed to upload. Please try again to send message or remove this message.");
        }
    }, [allMessagesRef, finalizeMessage, updateMessageMetadata, uploadFile, getFileFromRegistry]);

    const handleRemoveLocalMessage = useCallback((clientId: string) => {
        removeMessage(`temp-${clientId}`);
        removeMessage(clientId);
    }, [removeMessage]);

    const handleEditMessage = useCallback((message: MessageResponse) => {
        setEditingMessage(message);
        setReplyingTo(null);
    }, []);

    const handleUnsendMessage = useCallback(async (messageId: string) => {
        await deleteMessage(messageId);
    }, [deleteMessage]);

    const handleReplyMessage = useCallback((message: MessageResponse) => {
        setReplyingTo(message);
        setEditingMessage(null);
    }, []);

    return useMemo(() => ({
        ...chatBase,
        replyingTo,
        setReplyingTo,
        editingMessage,
        setEditingMessage,
        isSending,
        handleSendMessage,
        handleRetryUpload,
        handleRemoveLocalMessage,
        handleEditMessage,
        handleUnsendMessage,
        handleReplyMessage,
        cancelReply,
        cancelEdit
    }), [
        chatBase,
        replyingTo,
        editingMessage,
        isSending,
        handleSendMessage,
        handleRetryUpload,
        handleRemoveLocalMessage,
        handleEditMessage,
        handleUnsendMessage,
        handleReplyMessage,
        cancelReply,
        cancelEdit
    ]);
}
