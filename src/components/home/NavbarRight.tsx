import { Box, GridItem, HStack, IconButton, Menu } from "@chakra-ui/react";
import { BsFillGrid3X3GapFill } from "react-icons/bs";
import { FaBars, FaBell, FaFacebookMessenger, FaUserCircle } from "react-icons/fa";
import { NavLink } from "react-router-dom";
import type { UserNotification } from "../../entities/response/UserNotification";
import { Tooltip } from "../ui/tooltip";
import MessagesDropdown from "./MessagesDropdown";
import NotificationCount from "./NotificationCount";
import NotificationsDropdown from "./NotificationsDropdown";

type NavbarRightProps = {
	notifications: UserNotification[];
	isNotificationsLoading: boolean;
	unreadCount: number;
	onMarkAsRead: (notificationId: number) => void;
	onOpenMobileMenu: () => void;
};

const NavbarRight = ({
	notifications,
	isNotificationsLoading,
	unreadCount,
	onMarkAsRead,
	onOpenMobileMenu,
}: NavbarRightProps) => (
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
					<Box>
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
					</Box>
				</Menu.Trigger>
				<Menu.Positioner>
					<Menu.Content p={0} border="none" shadow="none" bg="transparent">
						<MessagesDropdown />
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
						<NotificationCount count={unreadCount} />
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
);

export default NavbarRight;
