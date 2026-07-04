import { Box, Text } from "@chakra-ui/react";

type NotificationCountProps = {
	count: number;
};

const NotificationCount = ({ count }: NotificationCountProps) => {
	if (count <= 0) return null;

	const displayCount = count > 99 ? "99+" : String(count);

	return (
		<Box
			position="absolute"
			top="-6px"
			right="-6px"
			bg="red.500"
			color="white"
			minW="18px"
			h="18px"
			px={1}
			rounded="full"
			display="flex"
			alignItems="center"
			justifyContent="center"
			lineHeight="1"
			borderWidth="2px"
			borderColor="white"
			pointerEvents="none"
		>
			<Text fontSize="10px" fontWeight="700">
				{displayCount}
			</Text>
		</Box>
	);
};

export default NotificationCount;
