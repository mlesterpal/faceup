import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CURRENT_USER_ID } from "../constants/currentUser";
import type { ConversationListItem } from "../entities/response/ConversationListItem";
import type { ConversationMessage } from "../entities/response/ConversationMessage";
import type { MarkConversationReadResponse } from "../entities/response/MarkConversationReadResponse";
import type { SendMessageResponse } from "../entities/response/SendMessageResponse";
import { getConversationMessages, getConversations, getUnreadConversationCount, markConversationRead, sendMessage } from "../services/messageService";

export type SendMessagePayload = {
    conversationId?: number;
    recipientUserId?: number;
    body: string;
};

export const useGetConversations = (userId: number = CURRENT_USER_ID) => {
    return useQuery<ConversationListItem[]>({
        queryKey: ["conversations", userId],
        queryFn: () => getConversations(userId),
    });
};

export const useGetConversationMessages = (
    conversationId: number | null,
    userId: number = CURRENT_USER_ID,
) => {
    return useQuery<ConversationMessage[]>({
        queryKey: ["messages", conversationId, userId],
        queryFn: () => getConversationMessages(conversationId as number, userId),
        enabled: !!conversationId,
    });
};

export const useGetUnreadConversationCount = (userId: number = CURRENT_USER_ID) => {
    return useQuery<number>({
        queryKey: ["messages-unread-count", userId],
        queryFn: () =>
            getUnreadConversationCount(userId).then(
                (response) => response.unreadConversationCount ?? 0,
            ),
    });
};

export const useSendMessage = (userId: number = CURRENT_USER_ID) => {
    const queryClient = useQueryClient();

    return useMutation<SendMessageResponse, Error, SendMessagePayload>({
        mutationFn: (payload) => sendMessage(userId, payload),
        onSuccess: (response) => {
            queryClient.invalidateQueries({ queryKey: ["conversations", userId] });
            queryClient.invalidateQueries({
                queryKey: ["messages", response.conversationId, userId],
            });
            queryClient.invalidateQueries({ queryKey: ["messages-unread-count", userId] });
        },
    });
};

export const useMarkConversationRead = (userId: number = CURRENT_USER_ID) => {
    const queryClient = useQueryClient();

    return useMutation<MarkConversationReadResponse, Error, number>({
        mutationFn: (conversationId) => markConversationRead(conversationId, userId),
        onSuccess: (_, conversationId) => {
            queryClient.invalidateQueries({ queryKey: ["conversations", userId] });
            queryClient.invalidateQueries({ queryKey: ["messages", conversationId, userId] });
            queryClient.invalidateQueries({ queryKey: ["messages-unread-count", userId] });
        },
    });
};
