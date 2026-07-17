import type { ConversationListItem } from "../entities/response/ConversationListItem";
import type { ConversationMessage } from "../entities/response/ConversationMessage";
import type { MarkConversationReadResponse } from "../entities/response/MarkConversationReadResponse";
import type { SendMessageResponse } from "../entities/response/SendMessageResponse";
import type { UnreadConversationCountResponse } from "../entities/response/UnreadConversationCountResponse";
import { axiosInstance } from "./apiClient";

type MessageResults<T> = { results: T[] };

type SendMessageRequest = {
    conversationId?: number;
    recipientUserId?: number;
    body: string;
};

const base = "/message";

export const getConversations = async (userId: number): Promise<ConversationListItem[]> => {
    const { data } = await axiosInstance.get<MessageResults<ConversationListItem>>(
        `${base}/conversations`,
        { params: { userId } },
    );
    return data.results ?? [];
};

export const getConversationMessages = async (
    conversationId: number,
    userId: number,
): Promise<ConversationMessage[]> => {
    const { data } = await axiosInstance.get<MessageResults<ConversationMessage>>(
        `${base}/conversations/${conversationId}/messages`,
        { params: { userId } },
    );
    return data.results ?? [];
};

export const sendMessage = async (
    userId: number,
    request: SendMessageRequest,
): Promise<SendMessageResponse> => {
    const { data } = await axiosInstance.post<SendMessageResponse>(
        `${base}/send`,
        request,
        { params: { userId } },
    );
    return data;
};

export const markConversationRead = async (
    conversationId: number,
    userId: number,
): Promise<MarkConversationReadResponse> => {
    const { data } = await axiosInstance.patch<MarkConversationReadResponse>(
        `${base}/conversations/${conversationId}/read`,
        null,
        { params: { userId } },
    );
    return data;
};

export const getUnreadConversationCount = async (
    userId: number,
): Promise<UnreadConversationCountResponse> => {
    const { data } = await axiosInstance.get<UnreadConversationCountResponse>(
        `${base}/unread-count`,
        { params: { userId } },
    );
    return data;
};
