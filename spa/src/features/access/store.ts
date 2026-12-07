import { createStore } from "@tanstack/store";
import { useStore } from "@tanstack/react-store";

import type { AccessStatus, SessionUser } from "./types";

interface AccessState {
    user: SessionUser | null;
    status: AccessStatus;
}

export const accessStore = createStore<AccessState>({
    user: null,
    status: "idle",
});

export function setLoading(): void {
    accessStore.setState((state) => ({ ...state, status: "loading" }));
}

export function setWelcome(): void {
    accessStore.setState((state) => ({
        ...state,
        user: null,
        status: "welcome",
    }));
}

export function setReady(user: SessionUser): void {
    accessStore.setState((state) => ({
        ...state,
        user,
        status: "ready",
    }));
}

export function setUser(user: SessionUser): void {
    accessStore.setState((state) => ({ ...state, user }));
}

export function useAccessStatus(): AccessStatus {
    return useStore(accessStore, (state) => state.status);
}

export function useUser(): SessionUser | null {
    return useStore(accessStore, (state) => state.user);
}

export function useIsReady(): boolean {
    return useStore(accessStore, (state) => state.status === "ready");
}
