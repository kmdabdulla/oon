import { createStore } from "@tanstack/store";
import { useStore } from "@tanstack/react-store";

import type { SessionStatus, User } from "./types";

interface AuthState {
    user: User | null;
    status: SessionStatus;
}

export const authStore = createStore<AuthState>({
    user: null,
    status: "idle",
});

export function setAuthenticated(user: User): void {
    authStore.setState((state) => ({
        ...state,
        user,
        status: "authenticated",
    }));
}

export function setGuest(): void {
    authStore.setState((state) => ({ ...state, user: null, status: "guest" }));
}

export function useAuthStatus(): SessionStatus {
    return useStore(authStore, (state) => state.status);
}

export function useUser(): User | null {
    return useStore(authStore, (state) => state.user);
}

export function useIsAuthenticated(): boolean {
    return useStore(authStore, (state) => state.status === "authenticated");
}
