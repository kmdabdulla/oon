import { useMutation } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";

import {
    resetPassword as resetPasswordRequest,
    sendPasswordResetLink as sendPasswordResetLinkRequest,
} from "@/features/auth/api/auth";
import { setAuthenticated } from "@/features/auth/store";
import { PASSWORD_RESET_EMAIL_KEY } from "@/lib/constants";

export function useSendPasswordResetLink() {
    return useMutation({
        mutationFn: sendPasswordResetLinkRequest,
        onSuccess: (_data, email) => {
            sessionStorage.setItem(PASSWORD_RESET_EMAIL_KEY, email);
        },
    });
}

export function useResetPassword() {
    const router = useRouter();

    return useMutation({
        mutationFn: resetPasswordRequest,
        onSuccess: (user) => {
            sessionStorage.removeItem(PASSWORD_RESET_EMAIL_KEY);
            setAuthenticated(user);
            router.navigate({ to: "/" });
        },
    });
}
