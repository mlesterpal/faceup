import { Box, Button, Circle, Flex, HStack, Icon, Input, InputGroup, Spinner, Text, VStack } from "@chakra-ui/react";
import { useMemo, useState } from "react";
import { FaSearch, FaUserCircle } from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";
import type { ConversationListItem } from "../../entities/response/ConversationListItem";
import type { MessengerChatTarget } from "../../entities/response/MessengerChatTarget";
import type { User } from "../../entities/response/User";
import { useGetConversations } from "../../hooks/MessageRepository";
import { useGetUsers } from "../../hooks/UserRepository";
import { resolveImageUrl } from "../../utils/resolveImageUrl";

type MessengerSearchResult =
    | { kind: "conversation"; target: MessengerChatTarget }
    | { kind: "user"; target: MessengerChatTarget };

type MessagesDropdownProps = {
    onSelectConversation?: (target: MessengerChatTarget) => void;
};

const MessagesDropdown = ({ onSelectConversation }: MessagesDropdownProps) => {
    const { currentUserId } = useAuth();
    const [filter, setFilter] = useState<"all" | "unread">("all");
    const [searchTerm, setSearchTerm] = useState("");
    const { data: conversations = [], isLoading: isConversationLoading } = useGetConversations(currentUserId ?? undefined);
    const { data: users = [], isLoading: isUsersLoading } = useGetUsers();

    const visibleResults = useMemo<MessengerSearchResult[]>(() => {
        const normalizedSearchTerm = searchTerm.trim().toLowerCase();
        const baseConversations =
            filter === "unread"
                ? conversations.filter((conversation) => conversation.unreadCount > 0)
                : conversations;

        const mappedConversations: MessengerSearchResult[] = baseConversations.map(
            (conversation) => ({
                kind: "conversation",
                target: toConversationTarget(conversation),
            }),
        );

        if (!normalizedSearchTerm) {
            return mappedConversations;
        }

        const filteredConversations = mappedConversations.filter(({ target }) => {
            const fullName = getTargetDisplayName(target).toLowerCase();
            const lastMessage = (target.lastMessageBody ?? "").toLowerCase();
            return `${fullName} ${lastMessage}`.includes(normalizedSearchTerm);
        });

        const conversationUserIds = new Set(
            conversations.map((conversation) => conversation.otherUserId),
        );

        const filteredUsers: MessengerSearchResult[] = users
            .filter((user) => user.id !== currentUserId)
            .filter((user) =>
                getUserFullName(user).toLowerCase().includes(normalizedSearchTerm),
            )
            .filter((user) => !conversationUserIds.has(user.id))
            .map((user) => ({
                kind: "user",
                target: toUserTarget(user),
            }));

        return [...filteredConversations, ...filteredUsers];
    }, [conversations, currentUserId, filter, searchTerm, users]);

    const isLoading = isConversationLoading || isUsersLoading;

    return (
        <Box w="380px" maxH="480px" bg="white" rounded="xl" shadow="xl" borderWidth="1px" borderColor="gray.200" overflow="hidden">
            <Box p={4} borderBottomWidth="1px" borderColor="gray.200">
                <Text fontSize="2xl" fontWeight="bold" color="#080809" mb={3}>
                    Chats
                </Text>
                <InputGroup mb={3} w="full" bg="gray.100" rounded="full" startElement={<FaSearch color="gray" />}>
                    <Input placeholder="Search in Messenger" border="none" bg="transparent" value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} />
                </InputGroup>
                <HStack gap={2}>
                    <Button
                        size="sm"
                        rounded="full"
                        bg={filter === "all" ? "blue.50" : "gray.100"}
                        color={filter === "all" ? "blue.600" : "#080809"}
                        onClick={() => setFilter("all")}
                    >
                        All
                    </Button>
                    <Button
                        size="sm"
                        rounded="full"
                        bg={filter === "unread" ? "blue.50" : "gray.100"}
                        color={filter === "unread" ? "blue.600" : "#080809"}
                        onClick={() => setFilter("unread")}
                    >
                        Unread
                    </Button>
                </HStack>
            </Box>

            <VStack align="stretch" gap={0} maxH="330px" overflowY="auto">
                {isLoading && (
                    <Flex px={4} py={5} justify="center">
                        <Spinner size="sm" />
                    </Flex>
                )}

                {!isLoading && visibleResults.length === 0 && (
                    <Text px={4} py={5} color="#6F7175" fontSize="14px">
                        No chats in this filter.
                    </Text>
                )}

                {visibleResults.map(({ kind, target }) => {
                    const avatarUrl = resolveImageUrl(target.otherUserProfilePicture);
                    const isUnread = target.unreadCount > 0;

                    return (
                        <Flex
                            key={target.chatKey}
                            align="center"
                            gap={3}
                            px={4}
                            py={3}
                            bg={isUnread ? "blue.50" : "white"}
                            _hover={{ bg: isUnread ? "blue.100" : "gray.50" }}
                            cursor="pointer"
                            onClick={() => onSelectConversation?.(target)}
                        >
                            <Circle size="10" bg="gray.200" overflow="hidden" flexShrink={0}>
                                {avatarUrl ? (
                                    <img
                                        src={avatarUrl}
                                        alt={getTargetDisplayName(target)}
                                        style={{
                                            width: "100%",
                                            height: "100%",
                                            objectFit: "cover",
                                        }}
                                    />
                                ) : (
                                    <Icon as={FaUserCircle} boxSize="10" color="gray.400" />
                                )}
                            </Circle>

                            <Box flex="1" minW={0}>
                                <Text color="#080809" fontSize="14px" fontWeight={isUnread ? "700" : "500"}>
                                    {getTargetDisplayName(target)}
                                </Text>
                                <Text color="#6F7175" fontSize="12px" lineClamp="1">
                                    {kind === "conversation"
                                        ? target.lastMessageBody ?? "No messages yet"
                                        : "Start new conversation"}
                                </Text>
                            </Box>

                            <VStack align="end" gap={1} flexShrink={0}>
                                <Text fontSize="11px" color="#6F7175">
                                    {kind === "conversation"
                                        ? formatTimeLabel(target.lastMessageCreatedAt ?? target.lastMessageAt)
                                        : ""}
                                </Text>
                                {isUnread && <Circle size="2" bg="blue.500" />}
                            </VStack>
                        </Flex>
                    );
                })}
            </VStack>

            <Box borderTopWidth="1px" borderColor="gray.200" p={3}>
                <Button size="sm" variant="ghost" color="blue.600" w="full">
                    See all in Messenger
                </Button>
            </Box>
        </Box>
    );
};

const getTargetDisplayName = (target: MessengerChatTarget): string => {
    const firstName = target.otherUserFirstName?.trim() ?? "";
    const lastName = target.otherUserLastName?.trim() ?? "";
    const fullName = `${firstName} ${lastName}`.trim();
    return fullName || `User ${target.otherUserId}`;
};

const getUserFullName = (user: User): string => {
    const firstName = user.firstName?.trim() ?? "";
    const lastName = user.lastName?.trim() ?? "";
    const fullName = `${firstName} ${lastName}`.trim();
    return fullName || `User ${user.id}`;
};

const toConversationTarget = (
    conversation: ConversationListItem,
): MessengerChatTarget => ({
    chatKey: `conversation-${conversation.conversationId}`,
    conversationId: conversation.conversationId,
    otherUserId: conversation.otherUserId,
    otherUserFirstName: conversation.otherUserFirstName,
    otherUserLastName: conversation.otherUserLastName,
    otherUserProfilePicture: conversation.otherUserProfilePicture,
    unreadCount: conversation.unreadCount,
    lastMessageBody: conversation.lastMessageBody,
    lastMessageCreatedAt: conversation.lastMessageCreatedAt,
    lastMessageAt: conversation.lastMessageAt,
});

const toUserTarget = (user: User): MessengerChatTarget => ({
    chatKey: `pending-user-${user.id}`,
    otherUserId: user.id,
    otherUserFirstName: user.firstName,
    otherUserLastName: user.lastName ?? null,
    otherUserProfilePicture: user.profilePicture ?? null,
    unreadCount: 0,
});

const formatTimeLabel = (timestamp?: string | null): string => {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    if (Number.isNaN(date.getTime())) return "";

    const diffMs = Date.now() - date.getTime();
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    if (diffMinutes < 1) return "now";
    if (diffMinutes < 60) return `${diffMinutes}m`;

    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `${diffHours}h`;

    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays}d`;

    return date.toLocaleDateString();
};

export default MessagesDropdown;
