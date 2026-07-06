import {
	Box,
	Circle,
	Flex,
	Icon,
	IconButton,
	Input,
	InputGroup,
	Menu,
	SimpleGrid,
	Text,
	VStack,
} from "@chakra-ui/react";
import { useMemo, useState } from "react";
import { FaSearch, FaUserCircle } from "react-icons/fa";
import { HiDotsHorizontal } from "react-icons/hi";

type MockFriend = {
	id: number;
	name: string;
	mutualFriendsCount: number;
	avatarUrl?: string;
};

const MOCK_FRIENDS: MockFriend[] = [
	{ id: 1, name: "Ava Thompson", mutualFriendsCount: 14 },
	{ id: 2, name: "Noah Garcia", mutualFriendsCount: 9 },
	{ id: 3, name: "Isla Cruz", mutualFriendsCount: 21 },
	{ id: 4, name: "Liam Santos", mutualFriendsCount: 6 },
	{ id: 5, name: "Mia Fernandez", mutualFriendsCount: 18 },
	{ id: 6, name: "Ethan Reyes", mutualFriendsCount: 11 },
];

const buildMutualFriendsLabel = (count: number) =>
	`${count} mutual friend${count === 1 ? "" : "s"}`;

const ProfileFriendsSection = () => {
	const [searchTerm, setSearchTerm] = useState("");
	const normalizedSearchTerm = searchTerm.trim().toLowerCase();

	const visibleFriends = useMemo(() => {
		if (!normalizedSearchTerm) return MOCK_FRIENDS;
		return MOCK_FRIENDS.filter((friend) =>
			friend.name.toLowerCase().includes(normalizedSearchTerm),
		);
	}, [normalizedSearchTerm]);

	return (
		<Box bg="white" rounded="lg" borderWidth="1px" borderColor="gray.200" p={5}>
			<Flex justify="space-between" align="center" mb={4}>
				<Box>
					<Text fontSize="lg" fontWeight="700" color="gray.800">
						Friends
					</Text>
					<Text fontSize="sm" color="gray.500">
						{visibleFriends.length} of {MOCK_FRIENDS.length}
					</Text>
				</Box>
				<InputGroup
					w="240px"
					bg="gray.100"
					rounded="full"
					startElement={<FaSearch color="gray" />}
				>
					<Input
						placeholder="Search friends"
						border="none"
						bg="transparent"
						value={searchTerm}
						onChange={(event) => setSearchTerm(event.target.value)}
					/>
				</InputGroup>
			</Flex>

			<SimpleGrid columns={2} gap={4}>
				{visibleFriends.map((friend) => (
					<Box
						key={friend.id}
						bg="white"
						borderWidth="1px"
						borderColor="gray.200"
						rounded="lg"
						p={3}
						shadow="sm"
					>
						<Flex justify="flex-end" mb={2}>
							<Menu.Root positioning={{ placement: "bottom-end" }}>
								<Menu.Trigger asChild>
									<IconButton
										size="xs"
										variant="ghost"
										rounded="full"
										color="gray.500"
										aria-label={`Actions for ${friend.name}`}
									>
										<HiDotsHorizontal />
									</IconButton>
								</Menu.Trigger>
								<Menu.Positioner>
									<Menu.Content minW="160px">
										<Menu.Item value={`view-${friend.id}`}>View profile</Menu.Item>
										<Menu.Item value={`message-${friend.id}`}>Message</Menu.Item>
										<Menu.Item value={`unfriend-${friend.id}`}>Unfriend</Menu.Item>
									</Menu.Content>
								</Menu.Positioner>
							</Menu.Root>
						</Flex>

						<VStack gap={2} align="center">
							<Circle size="64px" bg="gray.200" overflow="hidden">
								{friend.avatarUrl ? (
									<img
										src={friend.avatarUrl}
										alt={friend.name}
										style={{
											width: "100%",
											height: "100%",
											objectFit: "cover",
										}}
									/>
								) : (
									<Icon as={FaUserCircle} boxSize="64px" color="gray.400" />
								)}
							</Circle>
							<Text fontSize="sm" fontWeight="600" color="gray.800" textAlign="center">
								{friend.name}
							</Text>
							<Text fontSize="xs" color="gray.500" textAlign="center">
								{buildMutualFriendsLabel(friend.mutualFriendsCount)}
							</Text>
						</VStack>
					</Box>
				))}
			</SimpleGrid>
			{visibleFriends.length === 0 && (
				<Text mt={4} color="gray.500" fontSize="sm" textAlign="center">
					No friends match your search.
				</Text>
			)}
		</Box>
	);
};

export default ProfileFriendsSection;
