import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../context/AuthContext";
import type { UserNotification } from "../entities/response/UserNotification";
import { getNotifications, markNotificationAsRead, type MarkNotificationReadResponse } from "../services/notificationService";

export const useGetNotifications = (userId?: number) => {
    const { currentUserId } = useAuth();
    const resolvedUserId = userId ?? currentUserId;

    return useQuery<UserNotification[]>({
        queryKey: ["notifications", resolvedUserId],
        queryFn: () => getNotifications(resolvedUserId as number),
        enabled: !!resolvedUserId,
    });
};

export const useMarkNotificationAsRead = (userId?: number) => {
    const queryClient = useQueryClient();
    const { currentUserId } = useAuth();
    const resolvedUserId = userId ?? currentUserId;

    return useMutation<MarkNotificationReadResponse, Error, number>({
        mutationFn: (notificationId) => markNotificationAsRead(notificationId, resolvedUserId as number),
        onSuccess: (_, notificationId) => {
            queryClient.setQueryData<UserNotification[] | undefined>(
                ["notifications", resolvedUserId],
                (currentNotifications) => {
                    if (!currentNotifications) {
                        return currentNotifications;
                    }

                    return currentNotifications.map((notification) =>
                        notification.notificationId === notificationId
                            ? { ...notification, isRead: true }
                            : notification,
                    );
                },
            );

            queryClient.invalidateQueries({ queryKey: ["notifications", resolvedUserId] });
        },
    });
};
