import Navbar from "../../components/home/Navbar";
import PostCard from "../../components/home/PostCard";
import ProfileAbout from "../../components/profile/ProfileAbout";
import ProfileFriendsSection from "../../components/profile/ProfileFriendsSection";
import ProfileHeader from "../../components/profile/ProfileHeader";
import ProfileTabPlaceholder from "../../components/profile/ProfileTabPlaceholder";
import UserProfileAbout from "../../components/profile/UserProfileAbout";
import { ProfileTabList } from "../../components/profile/ProfileTabList";
import type { ProfileDetail } from "../../components/profile/profile.types";
import { useAuth } from "../../context/AuthContext";
import type { User } from "../../entities/response/User";
import { useGetPosts } from "../../hooks/PostRepository";
import { useGetUser, getProfilePictureErrorMessage, useUpdateProfilePicture } from "../../hooks/UserRepository";
import { resolveImageUrl } from "../../utils/resolveImageUrl";
import { Box, Grid, GridItem, Spinner, Tabs, Text } from "@chakra-ui/react";
import { useMemo, useState } from "react";
import { FiBookmark } from "react-icons/fi";
import { useParams } from "react-router-dom";
import { buildProfilePageName, buildProfilePlaceholderTabs, isOwnProfileUser, resolveProfileUserId } from "../../components/profile/ProfileWorker";

const PLACEHOLDER_TABS = buildProfilePlaceholderTabs(["photos", "reels"]);
const PINNED_DETAIL_ICON = <FiBookmark />;

const formatBirthDate = (birthDate?: string | null): string | null => {
    if (!birthDate) return null;

    const parsedDate = new Date(birthDate);
    if (Number.isNaN(parsedDate.getTime())) return birthDate;

    return parsedDate.toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
    });
};

const hasTextValue = (value?: string | null): value is string =>
    Boolean(value && value.trim());

const ProfilePage = () => {
    const { currentUserId } = useAuth();
    const { userId: userIdParam } = useParams();
    const profileUserId = resolveProfileUserId(userIdParam, currentUserId ?? 0);
    const isOwnProfile = isOwnProfileUser(profileUserId, currentUserId ?? 0);

    const { data: userPosts = [], isLoading, isError } = useGetPosts(profileUserId);
    const { data: user, isLoading: isUserLoading } = useGetUser(profileUserId);
    const uploadPicture = useUpdateProfilePicture(profileUserId);
    const [uploadError, setUploadError] = useState<string | null>(null);

    const avatarUrl = useMemo(() => resolveImageUrl(user?.profilePicture), [user?.profilePicture]);

    const displayName = user ? buildProfilePageName(user.firstName, user.lastName) : undefined;
    const pinnedDetails = useMemo<ProfileDetail[] | undefined>(() => {
        if (!user) return undefined;

        const detailCandidates: Array<{ label: string; value: string | null | undefined; visibility: User["bioVisibility"] | undefined }> = [
            { label: "Gender", value: user.gender, visibility: user.genderVisibility },
            { label: "Birthdate", value: formatBirthDate(user.birthDate), visibility: user.birthDateVisibility },
            { label: "Bio", value: user.bio, visibility: user.bioVisibility },
            { label: "Address", value: user.address, visibility: user.addressVisibility },
            { label: "Work", value: user.work, visibility: user.workVisibility },
            { label: "High School", value: user.highSchool, visibility: user.highSchoolVisibility },
            { label: "College", value: user.college, visibility: user.collegeVisibility },
            { label: "Hobbies", value: user.hobbies, visibility: user.hobbiesVisibility },
            { label: "Phone", value: user.phone, visibility: user.phoneVisibility },
        ];

        const mappedDetails = detailCandidates
            .filter((field) => field.visibility === "Pinned" && hasTextValue(field.value))
            .map((field) => ({
                icon: PINNED_DETAIL_ICON,
                label: `${field.label}: ${field.value}`,
            }));

        return mappedDetails.length > 0 ? mappedDetails : undefined;
    }, [user]);

    const handleProfilePictureSelected = (file: File) => {
        setUploadError(null);
        uploadPicture.mutate(file, {
            onError: (error) => {
                setUploadError(getProfilePictureErrorMessage(error));
            },
        });
    };

    return (
        <Box bg="#F2F4F7" minH="100vh">
            <Navbar />
            <Box mx="auto" maxW="940px" px={{ base: 4, md: 0 }} py={4}>
                <Tabs.Root defaultValue="all" variant="line" colorPalette="blue">
                    <Box bg="white" rounded="lg" borderWidth="1px" borderColor="gray.200" overflow="hidden">
                        {isUserLoading ? (
                            <Box py={12} textAlign="center">
                                <Spinner color="blue.500" />
                            </Box>
                        ) : (
                            <ProfileHeader
                                name={displayName}
                                details={pinnedDetails}
                                avatarUrl={avatarUrl}
                                readOnlyAvatar={!isOwnProfile}
                                onProfilePictureSelected={isOwnProfile ? handleProfilePictureSelected : undefined}
                                isUploadingAvatar={isOwnProfile && uploadPicture.isPending}
                                onProfilePictureError={isOwnProfile ? setUploadError : undefined}
                            />
                        )}
                        {uploadError && (
                            <Text px={6} pb={2} color="red.500" fontSize="sm">
                                {uploadError}
                            </Text>
                        )}
                        <ProfileTabList />
                    </Box>

                    <Box mt={4}>
                        <Tabs.Content value="all">
                            <Grid templateColumns={{ base: "1fr", lg: "1fr 2fr" }} gap={4} alignItems="start">
                                <GridItem>
                                    {isUserLoading ? (
                                        <Box bg="white" rounded="lg" borderWidth="1px" borderColor="gray.200" py={10} textAlign="center">
                                            <Spinner color="blue.500" />
                                        </Box>
                                    ) : (
                                        <ProfileAbout user={user} isOwnProfile={isOwnProfile} />
                                    )}
                                </GridItem>

                                <GridItem>
                                    {isLoading && (
                                        <Box py={8} textAlign="center">
                                            <Spinner color="blue.500" />
                                        </Box>
                                    )}
                                    {isError && (
                                        <Text py={4} color="red.500" textAlign="center">
                                            Failed to load posts.
                                        </Text>
                                    )}
                                    {!isLoading && !isError && <PostCard userPosts={userPosts} />}
                                </GridItem>
                            </Grid>
                        </Tabs.Content>
                        <Tabs.Content value="about">
                            {isUserLoading ? (
                                <Box bg="white" rounded="lg" borderWidth="1px" borderColor="gray.200" py={10} textAlign="center">
                                    <Spinner color="blue.500" />
                                </Box>
                            ) : (
                                <UserProfileAbout user={user} isOwnProfile={isOwnProfile} />
                            )}
                        </Tabs.Content>
                        <Tabs.Content value="friends">
                            <ProfileFriendsSection />
                        </Tabs.Content>

                        {PLACEHOLDER_TABS.map((tab) => (
                            <Tabs.Content key={tab.value} value={tab.value}>
                                <ProfileTabPlaceholder label={tab.label} />
                            </Tabs.Content>
                        ))}
                    </Box>
                </Tabs.Root>
            </Box>
        </Box>
    );
};

export default ProfilePage;
