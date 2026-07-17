import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import type { FriendUser } from "../entities/response/FriendUser";
import { acceptFriendRequest, cancelFriendRequest, getFriendSuggestions, getFriends, getIncomingFriendRequests, getOutgoingFriendRequests, rejectFriendRequest, sendFriendRequest, unfriend } from "../services/friendService";
import type { FriendRequestItem } from "../entities/response/FriendRequestItem";

const getErrorMessage = (error: unknown): string => {
	if (axios.isAxiosError(error)) {
		const message = error.response?.data?.message;
		if (typeof message === "string") return message;
	}
	if (error instanceof Error) return error.message;
	return "Something went wrong. Please try again.";
};

export interface IUseFriendsResult {
	data: FriendUser[] | undefined;
	isLoading: boolean;
	isError: boolean;
}

export const useFriends = (
	userId?: number,
): IUseFriendsResult => {
	const { currentUserId } = useAuth();
	const resolvedUserId = userId ?? currentUserId;

	return useQuery({
		queryKey: ["friends", resolvedUserId],
		queryFn: () => getFriends(resolvedUserId as number),
		enabled: !!resolvedUserId,
	});
};

export interface IUseIncomingFriendRequestsResult {
	data: FriendRequestItem[] | undefined;
	isLoading: boolean;
	isError: boolean;
}

export const useIncomingFriendRequests = (
	userId?: number,
): IUseIncomingFriendRequestsResult => {
	const { currentUserId } = useAuth();
	const resolvedUserId = userId ?? currentUserId;

	return useQuery({
		queryKey: ["friend-incoming", resolvedUserId],
		queryFn: () => getIncomingFriendRequests(resolvedUserId as number),
		enabled: !!resolvedUserId,
	});
};

export const useOutgoingFriendRequests = (
	userId?: number,
) => {
	const { currentUserId } = useAuth();
	const resolvedUserId = userId ?? currentUserId;

	return useQuery({
		queryKey: ["friend-outgoing", resolvedUserId],
		queryFn: () => getOutgoingFriendRequests(resolvedUserId as number),
		enabled: !!resolvedUserId,
	});
};

export const useFriendSuggestions = (
	userId?: number,
) => {
	const { currentUserId } = useAuth();
	const resolvedUserId = userId ?? currentUserId;

	return useQuery({
		queryKey: ["friend-suggestions", resolvedUserId],
		queryFn: () => getFriendSuggestions(resolvedUserId as number),
		enabled: !!resolvedUserId,
	});
};

export const useSendFriendRequest = (userId?: number) => {
	const queryClient = useQueryClient();
	const { currentUserId } = useAuth();
	const resolvedUserId = userId ?? currentUserId;

	return useMutation({
		mutationFn: (receiverId: number) =>
			sendFriendRequest(resolvedUserId as number, receiverId).then(() => undefined),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["friend-suggestions"] });
			queryClient.invalidateQueries({ queryKey: ["friend-outgoing"] });
		},
	});
};

export const useAcceptFriendRequest = (userId?: number) => {
	const queryClient = useQueryClient();
	const { currentUserId } = useAuth();
	const resolvedUserId = userId ?? currentUserId;

	return useMutation({
		mutationFn: (friendshipId: number) =>
			acceptFriendRequest(resolvedUserId as number, friendshipId).then(() => undefined),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["friend-incoming"] });
			queryClient.invalidateQueries({ queryKey: ["friends"] });
			queryClient.invalidateQueries({ queryKey: ["friend-suggestions"] });
		},
	});
};

export const useRejectFriendRequest = (userId?: number) => {
	const queryClient = useQueryClient();
	const { currentUserId } = useAuth();
	const resolvedUserId = userId ?? currentUserId;

	return useMutation({
		mutationFn: (friendshipId: number) =>
			rejectFriendRequest(resolvedUserId as number, friendshipId).then(() => undefined),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["friend-incoming"] });
			queryClient.invalidateQueries({ queryKey: ["friend-suggestions"] });
		},
	});
};

export const useCancelFriendRequest = (userId?: number) => {
	const queryClient = useQueryClient();
	const { currentUserId } = useAuth();
	const resolvedUserId = userId ?? currentUserId;

	return useMutation({
		mutationFn: (friendshipId: number) =>
			cancelFriendRequest(resolvedUserId as number, friendshipId).then(() => undefined),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["friend-outgoing"] });
			queryClient.invalidateQueries({ queryKey: ["friend-suggestions"] });
		},
	});
};

export const useUnfriend = (userId?: number) => {
	const queryClient = useQueryClient();
	const { currentUserId } = useAuth();
	const resolvedUserId = userId ?? currentUserId;

	return useMutation({
		mutationFn: (otherUserId: number) =>
			unfriend(resolvedUserId as number, otherUserId).then(() => undefined),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["friends"] });
			queryClient.invalidateQueries({ queryKey: ["friend-suggestions"] });
		},
	});
};

export { getErrorMessage };
