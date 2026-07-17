import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../context/AuthContext";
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

export const useGetConversations = (userId?: number) => {
    const { currentUserId } = useAuth();
    const resolvedUserId = userId ?? currentUserId;

    return useQuery<ConversationListItem[]>({
        queryKey: ["conversations", resolvedUserId],
        queryFn: () => getConversations(resolvedUserId as number),
        enabled: !!resolvedUserId,
    });
};

export const useGetConversationMessages = (
    conversationId: number | null,
    userId?: number,
) => {
    const { currentUserId } = useAuth();
    const resolvedUserId = userId ?? currentUserId;

    return useQuery<ConversationMessage[]>({
        queryKey: ["messages", conversationId, resolvedUserId],
        queryFn: () => getConversationMessages(conversationId as number, resolvedUserId as number),
        enabled: !!conversationId && !!resolvedUserId,
    });
};

export const useGetUnreadConversationCount = (userId?: number) => {
    const { currentUserId } = useAuth();
    const resolvedUserId = userId ?? currentUserId;

    return useQuery<number>({
        queryKey: ["messages-unread-count", resolvedUserId],
        queryFn: () =>
            getUnreadConversationCount(resolvedUserId as number).then(
                (response) => response.unreadConversationCount ?? 0,
            ),
        enabled: !!resolvedUserId,
    });
};

export const useSendMessage = (userId?: number) => {
    const queryClient = useQueryClient();
    const { currentUserId } = useAuth();
    const resolvedUserId = userId ?? currentUserId;

    return useMutation<SendMessageResponse, Error, SendMessagePayload>({
        mutationFn: (payload) => sendMessage(resolvedUserId as number, payload),
        onSuccess: (response) => {
            queryClient.invalidateQueries({ queryKey: ["conversations", resolvedUserId] });
            queryClient.invalidateQueries({
                queryKey: ["messages", response.conversationId, resolvedUserId],
            });
            queryClient.invalidateQueries({ queryKey: ["messages-unread-count", resolvedUserId] });
        },
    });
};

export const useMarkConversationRead = (userId?: number) => {
    const queryClient = useQueryClient();
    const { currentUserId } = useAuth();
    const resolvedUserId = userId ?? currentUserId;

    return useMutation<MarkConversationReadResponse, Error, number>({
        mutationFn: (conversationId) => markConversationRead(conversationId, resolvedUserId as number),
        onSuccess: (_, conversationId) => {
            queryClient.invalidateQueries({ queryKey: ["conversations", resolvedUserId] });
            queryClient.invalidateQueries({ queryKey: ["messages", conversationId, resolvedUserId] });
            queryClient.invalidateQueries({ queryKey: ["messages-unread-count", resolvedUserId] });
        },
    });
};
