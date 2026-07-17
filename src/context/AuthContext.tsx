import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { AuthResponse } from "../entities/response/AuthResponse";
import type { User } from "../entities/response/User";
import { axiosInstance } from "../services/apiClient";
import { clearAuthSession, getAuthToken, getAuthUser, setAuthSession } from "../services/authSession";

type AuthContextValue = {
    authUser: AuthResponse | null;
    currentUserId: number | null;
    isAuthenticated: boolean;
    isBootstrapping: boolean;
    setSession: (auth: AuthResponse) => void;
    clearSession: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

type AuthProviderProps = {
    children: ReactNode;
};

const toAuthResponse = (user: User, token: string): AuthResponse => ({
    token,
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName ?? null,
    profilePicture: user.profilePicture ?? null,
});

export const AuthProvider = ({ children }: AuthProviderProps) => {
    const [authUser, setAuthUser] = useState<AuthResponse | null>(() => getAuthUser());
    const [isBootstrapping, setIsBootstrapping] = useState<boolean>(true);

    useEffect(() => {
        const token = getAuthToken();
        if (!token) {
            setIsBootstrapping(false);
            return;
        }

        axiosInstance
            .get<User>("/user/me")
            .then((response) => {
                const session = toAuthResponse(response.data, token);
                setAuthUser(session);
                setAuthSession(session);
            })
            .catch(() => {
                clearAuthSession();
                setAuthUser(null);
            })
            .finally(() => {
                setIsBootstrapping(false);
            });
    }, []);

    const value = useMemo<AuthContextValue>(
        () => ({
            authUser,
            currentUserId: authUser?.id ?? null,
            isAuthenticated: !!authUser?.token,
            isBootstrapping,
            setSession: (auth) => {
                setAuthSession(auth);
                setAuthUser(auth);
            },
            clearSession: () => {
                clearAuthSession();
                setAuthUser(null);
            },
        }),
        [authUser, isBootstrapping],
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextValue => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within AuthProvider");
    }
    return context;
};
