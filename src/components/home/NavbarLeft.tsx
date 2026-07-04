import { GridItem, HStack, Input, InputGroup, Text } from "@chakra-ui/react";
import { FaSearch } from "react-icons/fa";

const NavbarLeft = () => (
	<GridItem>
		<HStack gap={3}>
			<Text
				fontSize="lg"
				color="blue.600"
				fontWeight="extrabold"
				fontFamily="sans-serif"
				mb={1}
			>
				FaceUp
			</Text>
			<InputGroup
				display={{ base: "none", md: "flex" }}
				w="250px"
				bg="gray.100"
				rounded="full"
				startElement={<FaSearch color="gray" />}
			>
				<Input placeholder="Search FaceUp" border="none" bg="transparent" />
			</InputGroup>
		</HStack>
	</GridItem>
);

export default NavbarLeft;
