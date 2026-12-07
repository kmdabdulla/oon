import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";

import { QUERY_KEYS } from "@/lib/constants";

import {
    lockWorkspace,
    requestRecovery,
    revealUsername,
    saveSecurity,
    startWorkspace,
    unlockWorkspace,
    updateShare,
    verifyRecovery,
} from "../api/access";
import { setReady, setWelcome } from "../store";
import type { SessionUser } from "../types";
import type { SaveAccessValues } from "../schemas/accessSchemas";

export function useStartWorkspace() {
    const queryClient = useQueryClient();
    const router = useRouter();

    return useMutation({
        mutationFn: startWorkspace,
        onSuccess: (session) => {
            if (session.user) {
                setReady(session.user);
                queryClient.setQueryData(QUERY_KEYS.session, session);
            }

            void router.navigate({ to: "/" });
        },
    });
}

export function useUnlock() {
    const queryClient = useQueryClient();
    const router = useRouter();

    return useMutation({
        mutationFn: (username: string) => unlockWorkspace(username),
        onSuccess: (session) => {
            if (session.user) {
                setReady(session.user);
                queryClient.setQueryData(QUERY_KEYS.session, session);
            }

            void router.navigate({ to: "/" });
        },
    });
}

export function useLock() {
    const queryClient = useQueryClient();
    const router = useRouter();

    return useMutation({
        mutationFn: lockWorkspace,
        onSuccess: () => {
            setWelcome();
            queryClient.setQueryData(QUERY_KEYS.session, {
                status: "welcome",
                user: null,
            });
            queryClient.removeQueries({ queryKey: QUERY_KEYS.security });
            void router.navigate({ to: "/welcome" });
        },
    });
}

export function useRequestRecovery() {
    return useMutation({
        mutationFn: (email: string) => requestRecovery(email),
    });
}

export function useVerifyRecovery() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (token: string) => verifyRecovery(token),
        onSuccess: (result) => {
            setReady(result.user);
            queryClient.setQueryData(QUERY_KEYS.session, {
                status: "ready",
                user: result.user,
            });
        },
    });
}

export function useSaveSecurity() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (values: SaveAccessValues) =>
            saveSecurity(values.username, values.email),
        onSuccess: (user: SessionUser) => {
            setReady(user);
            queryClient.setQueryData(QUERY_KEYS.session, {
                status: "ready",
                user,
            });
            void queryClient.invalidateQueries({
                queryKey: QUERY_KEYS.security,
            });
        },
    });
}

export function useShare() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: updateShare,
        onSuccess: (security) => {
            queryClient.setQueryData(QUERY_KEYS.security, security);
        },
    });
}

export function useRevealUsername() {
    return useMutation({
        mutationFn: revealUsername,
    });
}
