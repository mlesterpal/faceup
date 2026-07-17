import { Box, GridItem, HStack, IconButton, Menu } from "@chakra-ui/react";
import { useCallback, useState } from "react";
import { BsFillGrid3X3GapFill } from "react-icons/bs";
import { FaBars, FaBell, FaFacebookMessenger, FaUserCircle } from "react-icons/fa";
import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import type { MessengerChatTarget } from "../../entities/response/MessengerChatTarget";
import type { UserNotification } from "../../entities/response/UserNotification";
import { useGetUnreadConversationCount } from "../../hooks/MessageRepository";
import { Tooltip } from "../ui/tooltip";
import MessagesDropdown from "./MessagesDropdown";
import MessengerChatWindow from "./MessengerChatWindow";
import NotificationCount from "./NotificationCount";
import NotificationsDropdown from "./NotificationsDropdown";

type NavbarRightProps = {
	notifications: UserNotification[];
	isNotificationsLoading: boolean;
	notificationUnreadCount: number;
	onMarkAsRead: (notificationId: number) => void;
	onOpenMobileMenu: () => void;
};

const NavbarRight = ({
	notifications,
	isNotificationsLoading,
	notificationUnreadCount,
	onMarkAsRead,
	onOpenMobileMenu,
}: NavbarRightProps) => {
	const [openChats, setOpenChats] = useState<MessengerChatTarget[]>([]);
	const { currentUserId } = useAuth();
	const { data: messageUnreadCount = 0 } = useGetUnreadConversationCount(currentUserId ?? undefined);

	const handleSelectConversation = useCallback((conversation: MessengerChatTarget) => {
		setOpenChats((current) => {
			const existingIndex = current.findIndex((chat) => {
				if (
					conversation.conversationId &&
					chat.conversationId === conversation.conversationId
				) {
					return true;
				}

				return chat.otherUserId === conversation.otherUserId;
			});

			if (existingIndex >= 0) {
				return current.map((chat, index) =>
					index === existingIndex ? { ...chat, ...conversation } : chat,
				);
			}

			if (current.length < 2) {
				return [...current, conversation];
			}

			return [current[1], conversation];
		});
	}, []);

	const handleCloseConversation = useCallback((chatKey: string) => {
		setOpenChats((current) =>
			current.filter((conversation) => conversation.chatKey !== chatKey),
		);
	}, []);

	const handleConversationCreated = useCallback(
		(chatKey: string, conversationId: number) => {
			setOpenChats((current) => {
				const updatedChats = current.map((chat) =>
					chat.chatKey === chatKey
						? {
								...chat,
								chatKey: `conversation-${conversationId}`,
								conversationId,
								unreadCount: 0,
							}
						: chat,
				);

				const uniqueChats: MessengerChatTarget[] = [];
				for (const chat of updatedChats) {
					if (
						uniqueChats.some(
							(existing) =>
								(existing.conversationId &&
									chat.conversationId &&
									existing.conversationId === chat.conversationId) ||
								existing.otherUserId === chat.otherUserId,
						)
					) {
						continue;
					}

					uniqueChats.push(chat);
				}

				return uniqueChats.slice(-2);
			});
		},
		[],
	);

	return (
		<>
			<GridItem justifySelf="end">
				<HStack gap={2}>
					<Tooltip content="Menu" positioning={{ placement: "bottom" }}>
						<IconButton
							bg="gray.200"
							fontSize="lg"
							color="gray.700"
							rounded="full"
							aria-label="Menu"
						>
							<BsFillGrid3X3GapFill />
						</IconButton>
					</Tooltip>
					<Menu.Root positioning={{ placement: "bottom-end" }}>
						<Menu.Trigger asChild>
							<Box position="relative" display="inline-flex">
								<Tooltip content="Messenger" positioning={{ placement: "bottom" }}>
									<IconButton
										bg="gray.200"
										fontSize="lg"
										color="gray.700"
										rounded="full"
										aria-label="Messenger"
									>
										<FaFacebookMessenger />
									</IconButton>
								</Tooltip>
								<NotificationCount count={messageUnreadCount} />
							</Box>
						</Menu.Trigger>
						<Menu.Positioner>
							<Menu.Content p={0} border="none" shadow="none" bg="transparent">
								<MessagesDropdown onSelectConversation={handleSelectConversation} />
							</Menu.Content>
						</Menu.Positioner>
					</Menu.Root>
					<Menu.Root positioning={{ placement: "bottom-end" }}>
						<Menu.Trigger asChild>
							<Box position="relative" display="inline-flex">
								<IconButton
									fontSize="lg"
									color="gray.700"
									bg="gray.200"
									rounded="full"
									aria-label="Notifications"
								>
									<FaBell />
								</IconButton>
								<NotificationCount count={notificationUnreadCount} />
							</Box>
						</Menu.Trigger>
						<Menu.Positioner>
							<Menu.Content p={0} border="none" shadow="none" bg="transparent">
								<NotificationsDropdown
									notifications={notifications}
									isLoading={isNotificationsLoading}
									onMarkAsRead={onMarkAsRead}
								/>
							</Menu.Content>
						</Menu.Positioner>
					</Menu.Root>
					<Tooltip content="Profile" positioning={{ placement: "bottom" }}>
						<IconButton
							asChild
							fontSize="4xl"
							color="gray.400"
							rounded="full"
							aria-label="Profile"
						>
							<NavLink
								to="/profile"
								style={{
									display: "flex",
									alignItems: "center",
									textDecoration: "none",
								}}
							>
								<FaUserCircle />
							</NavLink>
						</IconButton>
					</Tooltip>

					<IconButton
						display={{ base: "inline-flex", md: "none" }}
						onClick={onOpenMobileMenu}
						variant="ghost"
						aria-label="Open Menu"
					>
						<FaBars />
					</IconButton>
				</HStack>
			</GridItem>

			{openChats.length > 0 && (
				<Box position="fixed" bottom="16px" right="16px" zIndex={1050}>
					<HStack align="end" gap={3}>
						{openChats.map((conversation) => (
							<MessengerChatWindow
								key={conversation.chatKey}
								conversation={conversation}
								onClose={handleCloseConversation}
								onConversationCreated={handleConversationCreated}
							/>
						))}
					</HStack>
				</Box>
			)}
		</>
	);
};

export default NavbarRight;
