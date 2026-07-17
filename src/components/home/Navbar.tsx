import { Box, Drawer, Grid, Text, VStack, useDisclosure } from "@chakra-ui/react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useGetNotifications, useMarkNotificationAsRead } from "../../hooks/NotificationRepository";
import NavbarCenter from "./NavbarCenter";
import NavbarLeft from "./NavbarLeft";
import NavbarRight from "./NavbarRight";

const NavbarDrawerLink = ({
	to,
	label,
	end,
}: {
	to: string;
	label: string;
	end?: boolean;
}) => (
	<NavLink
		to={to}
		end={end}
		style={{ textDecoration: "none", color: "inherit", width: "100%" }}
	>
		{({ isActive }) => (
			<Text
				fontWeight={isActive ? "600" : "400"}
				color={isActive ? "#1877f2" : "inherit"}
				px={2}
				py={1}
				rounded="md"
				bg={isActive ? "blue.50" : "transparent"}
			>
				{label}
			</Text>
		)}
	</NavLink>
);

const Navbar = () => {
	const { open, onOpen, setOpen } = useDisclosure();
	const { currentUserId } = useAuth();
	const { data: notifications = [], isLoading: isNotificationsLoading } = useGetNotifications(currentUserId ?? undefined);
	const markAsReadMutation = useMarkNotificationAsRead(currentUserId ?? undefined);
	const unreadCount = notifications.filter((notification) => !notification.isRead).length;

	return (
		<Box
			bg="white"
			boxShadow="sm"
			py={2}
			position="sticky"
			top={0}
			zIndex={1000}
		>
			<Grid
				templateColumns="1fr 2fr 1fr"
				alignItems="center"
				maxW="full"
				mx="55px"
			>
				<NavbarLeft />
				<NavbarCenter />
				<NavbarRight
					notifications={notifications}
					isNotificationsLoading={isNotificationsLoading}
					notificationUnreadCount={unreadCount}
					onMarkAsRead={(notificationId) => markAsReadMutation.mutate(notificationId)}
					onOpenMobileMenu={onOpen}
				/>
			</Grid>

			<Drawer.Root
				open={open}
				onOpenChange={(e) => setOpen(e.open)}
				placement="end"
			>
				<Drawer.Backdrop />
				<Drawer.Positioner>
					<Drawer.Content>
						<Drawer.Body>
							<VStack gap={4} align="stretch" mt={8}>
								<Text fontSize="lg" fontWeight="bold">
									Menu
								</Text>
								<NavbarDrawerLink to="/home" label="Home" end />
								<NavbarDrawerLink to="/friends" label="Friends" />
								<Text opacity={0.6}>Watch</Text>
								<Text opacity={0.6}>Notifications</Text>
								<NavbarDrawerLink to="/profile" label="Profile" />
							</VStack>
						</Drawer.Body>
					</Drawer.Content>
				</Drawer.Positioner>
			</Drawer.Root>
		</Box>
	);
};

export default Navbar;
