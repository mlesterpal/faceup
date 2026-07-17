import APIClient from "../services/apiClient";
import type { CreatePostPayload } from "../entities/post/CreatePost";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { UserPosts } from "../entities/response/UserPosts";
import { useAuth } from "../context/AuthContext";
import {
    createPostComment,
    getPostComments,
    getPostLikes,
    getPosts,
    togglePostLike,
    togglePostShare,
} from "../services/postService";
import type { TogglePostLikeResponse } from "../entities/response/TogglePostLikeResponse";
import type { TogglePostShareResponse } from "@/entities/response/TogglePostShareResponse";
import { deleteUserPost } from "../services/postService";
import type { DeleteUserPostResponse } from "../entities/response/DeleteUserPostResponse";
import type { PostLikeUser } from "../entities/response/PostLikeUser";
import type { CreatePostCommentResponse } from "../entities/response/CreatePostCommentResponse";
import type { PostComments } from "../entities/response/PostComments";

const createPost = new APIClient<UserPosts>("/post");

const buildPostFormData = ({ message, image }: CreatePostPayload): FormData => {
    const formData = new FormData();
    formData.append("message", message?.trim() ?? "");
    if (image) {
        formData.append("image", image);
    }
    return formData;
};

export const useCreatePost = () => {
    const queryClient = useQueryClient();

    return useMutation<void, Error, CreatePostPayload>({
        mutationFn: (data) =>
            createPost
                .postFormData(buildPostFormData(data))
                .then(() => undefined),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["posts"] });
        },
    });
};

export const useGetPosts = (userId: number | null) => {
    const { currentUserId } = useAuth();
    return useQuery<UserPosts[]>({
        queryKey: ["posts", userId ?? "all"],
        queryFn: () => getPosts(userId, currentUserId),
    });
};

export const useGetPostLikes = (
    postId: number | null,
    enabled: boolean = true,
) => {
    return useQuery<PostLikeUser[]>({
        queryKey: ["post-likes", postId],
        queryFn: () => getPostLikes(postId!),
        enabled: enabled && postId != null,
    });
};

export const useTogglePostLike = (userId?: number) => {
    const queryClient = useQueryClient();
    const { currentUserId } = useAuth();
    const resolvedUserId = userId ?? currentUserId;

    return useMutation<TogglePostLikeResponse, Error, number>({
        mutationFn: (postId) => togglePostLike(postId, resolvedUserId as number),
        onSuccess: (data) => {
            queryClient.setQueriesData<UserPosts[]>(
                { queryKey: ["posts"] },
                (posts) =>
                    posts?.map((post) =>
                        post.postId === data.postId
                            ? {
                                  ...post,
                                  likeCount: data.likeCount,
                                  isLiked: data.liked,
                              }
                            : post,
                    ),
            );
        },
    });
};

export const useTogglePostShare = (userId?: number) => {
    const queryClient = useQueryClient();
    const { currentUserId } = useAuth();
    const resolvedUserId = userId ?? currentUserId;

    return useMutation<TogglePostShareResponse, Error, number>({
        mutationFn: (postId) => togglePostShare(postId, resolvedUserId as number),
        onSuccess: (data) => {
            queryClient.setQueriesData<UserPosts[]>(
                { queryKey: ["posts"] },
                (posts) =>
                    posts?.map((post) =>
                        post.postId === data.postId
                            ? {
                                  ...post,
                                  shareCount: data.shareCount,
                                  isShared: data.isShared,
                              }
                            : post,
                    ),
            );
        },
    });
};

export const useDeleteUserPost = (userId?: number) => {
    const queryClient = useQueryClient();
    const { currentUserId } = useAuth();
    const resolvedUserId = userId ?? currentUserId;

    return useMutation<DeleteUserPostResponse, Error, number>({
        mutationFn: (postId: number) => deleteUserPost(postId, resolvedUserId as number),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["posts"] });
        },
    });
};

type CreatePostCommentVariables = {
    postId: number;
    comment: string;
};

export const useCreatePostComment = (userId?: number) => {
    const queryClient = useQueryClient();
    const { currentUserId } = useAuth();
    const resolvedUserId = userId ?? currentUserId;

    return useMutation<
        CreatePostCommentResponse,
        Error,
        CreatePostCommentVariables
    >({
        mutationFn: ({ postId, comment }) =>
            createPostComment(postId, { userId: resolvedUserId as number, comment }),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({
                queryKey: ["post-comments", variables.postId],
            });
        },
    });
};

export const useGetPostComments = (
    postId: number,
    enabled: boolean = true,
) => {
    return useQuery<PostComments[]>({
        queryKey: ["post-comments", postId],
        queryFn: () => getPostComments(postId),
        enabled,
    });
};
