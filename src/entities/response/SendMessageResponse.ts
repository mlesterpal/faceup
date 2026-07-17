export type SendMessageResponse = {
    messageId: number;
    conversationId: number;
    senderUserId: number;
    recipientUserId: number;
    body: string;
    createdAt: string;
};
