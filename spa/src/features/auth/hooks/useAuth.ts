import { useMutation } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";

import {
    login as loginRequest,
    logout as logoutRequest,
    register as registerRequest,
} from "@/features/auth/api/auth";
import {
    setAuthenticated,
    setGuest,
    useAuthStatus,
    useIsAuthenticated,
    useUser,
} from "@/features/auth/store";

export { useAuthStatus, useIsAuthenticated, useUser };

export function useLogout() {
    const router = useRouter();

    return useMutation({
        mutationFn: logoutRequest,
        onSuccess: () => {
            setGuest();
            router.navigate({ to: "/login" });
        },
    });
}

export function useRegister() {
    const router = useRouter();

    return useMutation({
        mutationFn: registerRequest,
        onSuccess: (user) => {
            setAuthenticated(user);
            router.navigate({ to: "/" });
        },
    });
}

export function useLogin() {
    const router = useRouter();

    return useMutation({
        mutationFn: loginRequest,
        onSuccess: (user) => {
            setAuthenticated(user);
            router.navigate({ to: "/" });
        },
    });
}
