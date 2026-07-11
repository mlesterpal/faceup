export type MessengerChatTarget = {
    chatKey: string;
    conversationId?: number;
    otherUserId: number;
    otherUserFirstName?: string | null;
    otherUserLastName?: string | null;
    otherUserProfilePicture?: string | null;
    unreadCount: number;
    lastMessageBody?: string | null;
    lastMessageCreatedAt?: string | null;
    lastMessageAt?: string | null;
};
