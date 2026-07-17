import type { AuthResponse } from "../entities/response/AuthResponse";

const AUTH_TOKEN_KEY = "faceup.auth.token";
const AUTH_USER_KEY = "faceup.auth.user";

const isBrowser = () => typeof window !== "undefined";

export const getAuthToken = (): string | null => {
    if (!isBrowser()) return null;
    return window.localStorage.getItem(AUTH_TOKEN_KEY);
};

export const getAuthUser = (): AuthResponse | null => {
    if (!isBrowser()) return null;

    const serialized = window.localStorage.getItem(AUTH_USER_KEY);
    if (!serialized) return null;

    try {
        return JSON.parse(serialized) as AuthResponse;
    } catch {
        return null;
    }
};

export const setAuthSession = (auth: AuthResponse) => {
    if (!isBrowser()) return;
    window.localStorage.setItem(AUTH_TOKEN_KEY, auth.token);
    window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(auth));
};

export const clearAuthSession = () => {
    if (!isBrowser()) return;
    window.localStorage.removeItem(AUTH_TOKEN_KEY);
    window.localStorage.removeItem(AUTH_USER_KEY);
};
