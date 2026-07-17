import { Box, Circle, Flex, Icon, IconButton, Input, Spinner, Text, VStack } from "@chakra-ui/react";
import { useEffect, useMemo, useState } from "react";
import { FaUserCircle } from "react-icons/fa";
import { IoClose } from "react-icons/io5";
import { useAuth } from "../../context/AuthContext";
import type { MessengerChatTarget } from "../../entities/response/MessengerChatTarget";
import { useGetConversationMessages, useMarkConversationRead, useSendMessage } from "../../hooks/MessageRepository";
import { resolveImageUrl } from "../../utils/resolveImageUrl";

type MessengerChatWindowProps = {
    conversation: MessengerChatTarget;
    onClose: (chatKey: string) => void;
    onConversationCreated: (chatKey: string, conversationId: number) => void;
};

const MessengerChatWindow = ({
    conversation,
    onClose,
    onConversationCreated,
}: MessengerChatWindowProps) => {
    const { currentUserId } = useAuth();
    const avatarUrl = resolveImageUrl(conversation.otherUserProfilePicture);
    const [messageDraft, setMessageDraft] = useState("");
    const { data: messages = [], isLoading } = useGetConversationMessages(
        conversation.conversationId ?? null,
        currentUserId ?? undefined,
    );
    const sendMessageMutation = useSendMessage(currentUserId ?? undefined);
    const markReadMutation = useMarkConversationRead(currentUserId ?? undefined);

    useEffect(() => {
        if (conversation.conversationId && conversation.unreadCount > 0) {
            markReadMutation.mutate(conversation.conversationId);
        }
    }, [
        conversation.conversationId,
        conversation.unreadCount,
        markReadMutation,
    ]);

    const conversationName = useMemo(() => {
        const firstName = conversation.otherUserFirstName?.trim() ?? "";
        const lastName = conversation.otherUserLastName?.trim() ?? "";
        const fullName = `${firstName} ${lastName}`.trim();
        return fullName || `User ${conversation.otherUserId}`;
    }, [conversation.otherUserFirstName, conversation.otherUserId, conversation.otherUserLastName]);

    const handleSend = () => {
        const body = messageDraft.trim();
        if (!body) {
            return;
        }

        sendMessageMutation.mutate(
            {
                conversationId: conversation.conversationId,
                recipientUserId: conversation.otherUserId,
                body,
            },
            {
                onSuccess: (response) => {
                    if (!conversation.conversationId) {
                        onConversationCreated(conversation.chatKey, response.conversationId);
                    }
                    setMessageDraft("");
                },
            },
        );
    };

    return (
        <Box
            w="320px"
            h="420px"
            bg="white"
            borderWidth="1px"
            borderColor="gray.200"
            rounded="xl"
            shadow="xl"
            overflow="hidden"
        >
            <Flex
                align="center"
                justify="space-between"
                px={3}
                py={2}
                borderBottomWidth="1px"
                borderColor="gray.200"
                bg="blue.50"
            >
                <Flex align="center" gap={2} minW={0}>
                    <Circle size="8" bg="gray.200" overflow="hidden" flexShrink={0}>
                        {avatarUrl ? (
                            <img
                                src={avatarUrl}
                                alt={conversationName}
                                style={{ width: "100%", height: "100%", objectFit: "cover" }}
                            />
                        ) : (
                            <Icon as={FaUserCircle} boxSize="8" color="gray.400" />
                        )}
                    </Circle>
                    <Text fontSize="sm" fontWeight="700" color="gray.800" lineClamp="1">
                        {conversationName}
                    </Text>
                </Flex>
                <IconButton
                    size="xs"
                    variant="ghost"
                    rounded="full"
                    aria-label={`Close chat with ${conversationName}`}
                    onClick={() => onClose(conversation.chatKey)}
                >
                    <IoClose />
                </IconButton>
            </Flex>

            <VStack align="stretch" gap={2} p={3} h="318px" overflowY="auto">
                {isLoading && (
                    <Flex justify="center" py={2}>
                        <Spinner size="sm" />
                    </Flex>
                )}
                {!isLoading && messages.length === 0 && (
                    <Text color="#6F7175" fontSize="12px">
                        No messages yet.
                    </Text>
                )}
                {messages.map((message) => {
                    const isFromCurrentUser = message.senderUserId === currentUserId;

                    return (
                        <Flex
                            key={message.messageId}
                            justify={isFromCurrentUser ? "flex-end" : "flex-start"}
                        >
                            <Box
                                maxW="78%"
                                px={3}
                                py={2}
                                rounded="lg"
                                bg={isFromCurrentUser ? "blue.500" : "gray.100"}
                                color={isFromCurrentUser ? "white" : "gray.800"}
                            >
                                <Text fontSize="sm">{message.body}</Text>
                                <Text
                                    fontSize="10px"
                                    mt={1}
                                    opacity={isFromCurrentUser ? 0.85 : 0.7}
                                >
                                    {new Date(message.createdAt).toLocaleTimeString([], {
                                        hour: "2-digit",
                                        minute: "2-digit",
                                    })}
                                </Text>
                            </Box>
                        </Flex>
                    );
                })}
            </VStack>

            <Box borderTopWidth="1px" borderColor="gray.200" p={2}>
                <Input
                    size="sm"
                    rounded="full"
                    bg="gray.100"
                    border="none"
                    placeholder="Type a message..."
                    value={messageDraft}
                    onChange={(event) => setMessageDraft(event.target.value)}
                    disabled={sendMessageMutation.isPending}
                    onKeyDown={(event) => {
                        if (event.key === "Enter") {
                            event.preventDefault();
                            handleSend();
                        }
                    }}
                />
            </Box>
        </Box>
    );
};

export default MessengerChatWindow;
