export type ConversationMessage = {
    messageId: number;
    conversationId: number;
    senderUserId: number;
    senderFirstName?: string | null;
    senderLastName?: string | null;
    senderProfilePicture?: string | null;
    body: string;
    createdAt: string;
    isRead: boolean;
};
