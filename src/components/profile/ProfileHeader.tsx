/** @see ./README.md — layout map and change cookbook */
import {
    Box,
    Button,
    Flex,
    HStack,
    Separator,
    Tabs,
    Text,
} from "@chakra-ui/react";
import ProfileAvatarMenu from "./ProfileAvatarMenu";
import { FaFacebook, FaGraduationCap } from "react-icons/fa";
import {
    DEFAULT_PROFILE,
    type ProfileDetail,
    type ProfileHeaderProps,
} from "./profile.types";
import { getProfileDisplayName } from "./ProfileWorker";

const DEFAULT_DETAILS: ProfileDetail[] = [
    { icon: <FaFacebook />, label: "Facebook" },
    {
        icon: <FaGraduationCap />,
        label: "Ark of the Covenant Montessori Chamber of Learning",
    },
];

const ProfileHeader = ({
    name = DEFAULT_PROFILE.name,
    friendCount = DEFAULT_PROFILE.friendCount,
    details = DEFAULT_DETAILS,
    avatarUrl,
    readOnlyAvatar = false,
    onProfilePictureSelected,
    isUploadingAvatar = false,
    onProfilePictureError,
}: ProfileHeaderProps) => {
    const displayName = getProfileDisplayName(name);

    return (
        <Flex
            direction={{ base: "column", md: "row" }}
            align={{ base: "center", md: "flex-start" }}
            gap={{ base: 4, md: 6 }}
            px={{ base: 4, md: 6 }}
            py={6}
        >
            <ProfileAvatarMenu
                avatarUrl={avatarUrl}
                readOnly={readOnlyAvatar}
                onFileSelected={onProfilePictureSelected}
                isUploading={isUploadingAvatar}
                onValidationError={onProfilePictureError}
            />

            <Flex
                direction="column"
                flex="1"
                minW={0}
                align={{ base: "center", md: "flex-start" }}
                gap={2}
            >
                <Text
                    fontSize={{ base: "2xl", md: "3xl" }}
                    fontWeight="bold"
                    color="#080809"
                    textAlign={{ base: "center", md: "left" }}
                >
                    {displayName}
                </Text>
                <Text
                    fontSize="sm"
                    color="#6F7175"
                    fontWeight="500"
                    textAlign={{ base: "center", md: "left" }}
                >
                    {friendCount} friends
                </Text>
                <Flex
                    direction="column"
                    gap={1}
                    align={{ base: "center", md: "flex-start" }}
                    mt={1}
                >
                    {details.map((detail) => (
                        <HStack
                            key={detail.label}
                            gap={2}
                            color="#6F7175"
                            fontSize="sm"
                            fontWeight="500"
                        >
                            <Box color="gray.600" fontSize="lg" lineHeight={0}>
                                {detail.icon}
                            </Box>
                            <Text>{detail.label}</Text>
                        </HStack>
                    ))}
                </Flex>
            </Flex>

            <HStack
                gap={2}
                flexWrap="wrap"
                justify={{ base: "center", md: "flex-end" }}
                align="center"
                alignSelf={{ base: "stretch", md: "flex-end" }}
            >
                <Button
                    bg="blue.600"
                    color="white"
                    rounded="md"
                    fontWeight="600"
                    _hover={{ bg: "blue.700" }}
                    flex={{ base: "1", md: "0 0 auto" }}
                >
                    + Add to story
                </Button>
                <Button
                    bg="gray.100"
                    color="#080809"
                    rounded="md"
                    fontWeight="600"
                    _hover={{ bg: "gray.200" }}
                    flex={{ base: "1", md: "0 0 auto" }}
                >
                    Edit profile
                </Button>
            </HStack>
        </Flex>
    );
};

export default ProfileHeader;
