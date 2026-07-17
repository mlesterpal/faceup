export type AuthResponse = {
    token: string;
    id: number;
    firstName?: string | null;
    lastName?: string | null;
    profilePicture?: string | null;
};
