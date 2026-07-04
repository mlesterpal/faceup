import { Box, Separator, Tabs } from "@chakra-ui/react";
import { PROFILE_TABS, PROFILE_TAB_LABELS } from "./profile.types";

export const ProfileTabList = () => (
    <>
        <Separator borderColor="gray.200" />
        <Box
            overflowX="auto"
            px={{ base: 2, md: 4 }}
            css={{
                "&::-webkit-scrollbar": {
                    display: "none",
                },
                "-ms-overflow-style": "none",
                "scrollbar-width": "none",
            }}
        >
            <Tabs.List borderBottom="none" gap={0}>
                {PROFILE_TABS.map((tab) => (
                    <Tabs.Trigger
                        key={tab}
                        value={tab}
                        px={4}
                        py={3}
                        fontWeight="600"
                        color="#6F7175"
                        _selected={{ color: "blue.600" }}
                        _hover={{ bg: "gray.100" }}
                    >
                        {PROFILE_TAB_LABELS[tab]}
                    </Tabs.Trigger>
                ))}
            </Tabs.List>
        </Box>
    </>
);
