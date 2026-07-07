import { Box, Button, Circle, Flex, HStack, Icon, Input, InputGroup, Text, VStack } from "@chakra-ui/react";
import { useMemo, useState } from "react";
import { FaSearch, FaUserCircle } from "react-icons/fa";
import { resolveImageUrl } from "../../utils/resolveImageUrl";

type MockConversation = {
    id: number;
    name: string;
    lastMessage: string;
    timeLabel: string;
    avatarUrl?: string | null;
    isUnread: boolean;
};

const MOCK_CONVERSATIONS: MockConversation[] = [
    {
        id: 1,
        name: "Ava Thompson",
        lastMessage: "Are we still on for tonight?",
        timeLabel: "2m",
        isUnread: true,
    },
    {
        id: 2,
        name: "Noah Garcia",
        lastMessage: "Sent you the design files.",
        timeLabel: "12m",
        isUnread: true,
    },
    {
        id: 3,
        name: "Mia Fernandez",
        lastMessage: "Thanks! Talk later.",
        timeLabel: "1h",
        isUnread: false,
    },
    {
        id: 4,
        name: "Liam Santos",
        lastMessage: "Let's catch up this weekend.",
        timeLabel: "3h",
        isUnread: false,
    },
    {
        id: 5,
        name: "Isla Cruz",
        lastMessage: "Can you review my post draft?",
        timeLabel: "1d",
        isUnread: true,
    },
];

const MessagesDropdown = () => {
    const [filter, setFilter] = useState<"all" | "unread">("all");
    const [searchTerm, setSearchTerm] = useState("");

    const visibleConversations = useMemo(() => {
        const normalizedSearchTerm = searchTerm.trim().toLowerCase();
        const baseConversations = filter === "unread" ? MOCK_CONVERSATIONS.filter((conversation) => conversation.isUnread) : MOCK_CONVERSATIONS;

        if (!normalizedSearchTerm) return baseConversations;

        return baseConversations.filter((conversation) => {
            const combinedText = `${conversation.name} ${conversation.lastMessage}`.toLowerCase();
            return combinedText.includes(normalizedSearchTerm);
        });
    }, [filter, searchTerm]);

    return (
        <Box w="380px" maxH="480px" bg="white" rounded="xl" shadow="xl" borderWidth="1px" borderColor="gray.200" overflow="hidden">
            <Box p={4} borderBottomWidth="1px" borderColor="gray.200">
                <Text fontSize="2xl" fontWeight="bold" color="#080809" mb={3}>
                    Chats
                </Text>
                <InputGroup mb={3} w="full" bg="gray.100" rounded="full" startElement={<FaSearch color="gray" />}>
                    <Input placeholder="Search Messenger" border="none" bg="transparent" value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} />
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
                {visibleConversations.length === 0 && (
                    <Text px={4} py={5} color="#6F7175" fontSize="14px">
                        No chats in this filter.
                    </Text>
                )}

                {visibleConversations.map((conversation) => {
                    const avatarUrl = resolveImageUrl(conversation.avatarUrl);

                    return (
                        <Flex
                            key={conversation.id}
                            align="center"
                            gap={3}
                            px={4}
                            py={3}
                            bg={conversation.isUnread ? "blue.50" : "white"}
                            _hover={{ bg: conversation.isUnread ? "blue.100" : "gray.50" }}
                        >
                            <Circle size="10" bg="gray.200" overflow="hidden" flexShrink={0}>
                                {avatarUrl ? (
                                    <img
                                        src={avatarUrl}
                                        alt={conversation.name}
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
                                <Text color="#080809" fontSize="14px" fontWeight={conversation.isUnread ? "700" : "500"}>
                                    {conversation.name}
                                </Text>
                                <Text color="#6F7175" fontSize="12px" lineClamp="1">
                                    {conversation.lastMessage}
                                </Text>
                            </Box>

                            <VStack align="end" gap={1} flexShrink={0}>
                                <Text fontSize="11px" color="#6F7175">
                                    {conversation.timeLabel}
                                </Text>
                                {conversation.isUnread && <Circle size="2" bg="blue.500" />}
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

export default MessagesDropdown;
