import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import type {
    CreateUser,
    CreateUserPayload,
} from "../entities/post/CreateUser";
import type { AuthResponse } from "../entities/response/AuthResponse";
import type { UpdateUserProfilePayload } from "../entities/response/UpdateUserProfilePayload";
import type { UpdateProfilePictureResponse } from "../entities/response/UpdateProfilePictureResponse";
import type { User } from "../entities/response/User";
import {
    getUser,
    getUsers,
    registerUser,
    updateProfileFieldVisibility,
    updateUserProfile,
    type UpdateProfileFieldVisibilityRequest,
    type UpdateProfileFieldVisibilityResponse,
    uploadProfilePicture,
} from "../services/userService";
import { formatBirthDateIso } from "../utils/formatBirthDateIso";

function toCreateUserPayload(data: CreateUser): CreateUserPayload {
    const { birthMonth, birthDay, birthYear, ...rest } = data;
    return {
        ...rest,
        birthDate: formatBirthDateIso(birthYear, birthMonth, birthDay),
    };
}

export const useCreateUser = () => {
    return useMutation<AuthResponse, Error, CreateUser>({
        mutationFn: (data: CreateUser) =>
            registerUser(toCreateUserPayload(data)),
    });
};

export const useGetUser = (userId?: number) => {
    const { currentUserId } = useAuth();
    const resolvedUserId = userId ?? currentUserId;

    return useQuery<User>({
        queryKey: ["user", resolvedUserId],
        queryFn: () => getUser(resolvedUserId as number),
        enabled: !!resolvedUserId,
    });
};

export const getProfilePictureErrorMessage = (error: unknown): string => {
    if (axios.isAxiosError(error)) {
        const message = error.response?.data?.message;
        if (typeof message === "string") return message;
    }
    if (error instanceof Error) return error.message;
    return "Failed to upload profile picture.";
};

export const useUpdateProfilePicture = (userId?: number) => {
    const queryClient = useQueryClient();
    const { currentUserId } = useAuth();
    const resolvedUserId = userId ?? currentUserId;

    return useMutation<UpdateProfilePictureResponse, Error, File>({
        mutationFn: (file) => uploadProfilePicture(resolvedUserId as number, file),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["user", resolvedUserId] });
        },
    });
};

type UpdateUserProfileVariables =
    | { payload: UpdateUserProfilePayload }
    | { field: keyof UpdateUserProfilePayload; value: string | null };

const toUpdateUserProfilePayload = (
    variables: UpdateUserProfileVariables,
): UpdateUserProfilePayload => {
    if ("payload" in variables) {
        return variables.payload;
    }

    return { [variables.field]: variables.value };
};

export const useUpdateUserProfile = (userId?: number) => {
    const queryClient = useQueryClient();
    const { currentUserId } = useAuth();
    const resolvedUserId = userId ?? currentUserId;

    return useMutation<User, Error, UpdateUserProfileVariables>({
        mutationFn: (variables) =>
            updateUserProfile(resolvedUserId as number, toUpdateUserProfilePayload(variables)),
        onSuccess: (updatedUser) => {
            queryClient.setQueryData<User | undefined>(
                ["user", resolvedUserId],
                (currentUser) => {
                    if (!currentUser) {
                        return updatedUser;
                    }

                    return {
                        ...currentUser,
                        ...updatedUser,
                    };
                },
            );
        },
    });
};

export const useUpdateProfileFieldVisibility = (userId?: number) => {
    const queryClient = useQueryClient();
    const { currentUserId } = useAuth();
    const resolvedUserId = userId ?? currentUserId;

    return useMutation<
        UpdateProfileFieldVisibilityResponse,
        Error,
        UpdateProfileFieldVisibilityRequest
    >({
        mutationFn: (payload) => updateProfileFieldVisibility(resolvedUserId as number, payload),
        onSuccess: (response) => {
            queryClient.setQueryData<User | undefined>(
                ["user", resolvedUserId],
                (currentUser) => {
                    if (!currentUser) return currentUser;

                    const visibilityByField: Record<string, keyof User> = {
                        bio: "bioVisibility",
                        address: "addressVisibility",
                        work: "workVisibility",
                        highSchool: "highSchoolVisibility",
                        college: "collegeVisibility",
                        hobbies: "hobbiesVisibility",
                        phone: "phoneVisibility",
                        gender: "genderVisibility",
                        birthDate: "birthDateVisibility",
                    };

                    const visibilityKey = visibilityByField[response.fieldName];
                    if (!visibilityKey) return currentUser;

                    return {
                        ...currentUser,
                        [visibilityKey]: response.visibility,
                    };
                },
            );
        },
    });
};

export const useGetUsers = () => {
    return useQuery<User[]>({
        queryKey: ["users"],
        queryFn: () => getUsers(),
    });
};
