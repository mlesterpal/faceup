import { Box, GridItem, HStack, IconButton } from "@chakra-ui/react";
import type { ComponentType } from "react";
import { FiUser, FiYoutube } from "react-icons/fi";
import { GoHome } from "react-icons/go";
import { IoStorefrontOutline } from "react-icons/io5";
import { PiUsersThree } from "react-icons/pi";
import { NavLink } from "react-router-dom";
import { Tooltip } from "../ui/tooltip";

const CENTER_NAV_ITEMS = [
	{ id: "home", label: "Home", to: "/home", icon: GoHome, end: true },
	{ id: "friends", label: "Friends", to: "/friends", icon: FiUser, end: false },
] as const;

type NavbarNavButtonProps = {
	to: string;
	label: string;
	icon: ComponentType<{ size?: number }>;
	end?: boolean;
};

const NavbarNavButton = ({ to, label, icon: Icon, end }: NavbarNavButtonProps) => (
	<Tooltip content={label} positioning={{ placement: "bottom" }}>
		<IconButton asChild variant="ghost" aria-label={label}>
			<NavLink
				to={to}
				end={end}
				style={{
					display: "flex",
					alignItems: "center",
					textDecoration: "none",
				}}
			>
				{({ isActive }) => (
					<Box
						px={4}
						py={2}
						rounded="lg"
						borderBottomWidth="3px"
						borderBottomColor={isActive ? "#1877f2" : "transparent"}
						color={isActive ? "#1877f2" : "gray.600"}
						bg={isActive ? "gray.100" : "transparent"}
						_hover={{ color: "#1877f2", bg: "gray.100" }}
						display="flex"
						alignItems="center"
					>
						<Icon size={22} />
					</Box>
				)}
			</NavLink>
		</IconButton>
	</Tooltip>
);

const NavbarCenter = () => (
	<GridItem justifySelf="center">
		<HStack gap={14}>
			{CENTER_NAV_ITEMS.map((item) => (
				<NavbarNavButton
					key={item.id}
					to={item.to}
					label={item.label}
					icon={item.icon}
					end={item.end}
				/>
			))}

			<Tooltip content="Groups" positioning={{ placement: "bottom" }}>
				<IconButton
					variant="ghost"
					color="gray.600"
					opacity={0.6}
					cursor="default"
					aria-label="Groups"
				>
					<PiUsersThree size={22} />
				</IconButton>
			</Tooltip>

			<Tooltip content="Store" positioning={{ placement: "bottom" }}>
				<IconButton
					variant="ghost"
					color="gray.600"
					opacity={0.6}
					cursor="default"
					aria-label="Store"
				>
					<IoStorefrontOutline size={22} />
				</IconButton>
			</Tooltip>

			<Tooltip content="Watch" positioning={{ placement: "bottom" }}>
				<IconButton
					variant="ghost"
					color="gray.600"
					opacity={0.6}
					cursor="default"
					aria-label="Watch"
				>
					<FiYoutube size={22} />
				</IconButton>
			</Tooltip>
		</HStack>
	</GridItem>
);

export default NavbarCenter;
