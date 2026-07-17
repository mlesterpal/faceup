export type ConversationListItem = {
    conversationId: number;
    otherUserId: number;
    otherUserFirstName?: string | null;
    otherUserLastName?: string | null;
    otherUserProfilePicture?: string | null;
    lastMessageId?: number | null;
    lastMessageSenderUserId?: number | null;
    lastMessageBody?: string | null;
    lastMessageCreatedAt?: string | null;
    lastMessageAt?: string | null;
    unreadCount: number;
};
