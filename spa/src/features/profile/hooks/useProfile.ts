import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";

import { setAuthenticated, setGuest } from "@/features/auth/store";
import {
    changePassword as changePasswordRequest,
    deleteAccount as deleteAccountRequest,
    sendVerificationEmail as sendVerificationEmailRequest,
    unlinkSocialAccount as unlinkSocialAccountRequest,
    updateProfile as updateProfileRequest,
} from "@/features/profile/api/profile";
import { QUERY_KEYS } from "@/lib/constants";

export function useUpdateProfile() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: updateProfileRequest,
        onSuccess: (user) => {
            setAuthenticated(user);
            queryClient.setQueryData(QUERY_KEYS.me, user);
        },
    });
}

export function useChangePassword() {
    return useMutation({
        mutationFn: changePasswordRequest,
    });
}

export function useSendVerificationEmail() {
    return useMutation({
        mutationFn: sendVerificationEmailRequest,
    });
}

export function useDeleteAccount() {
    const queryClient = useQueryClient();
    const router = useRouter();

    return useMutation({
        mutationFn: deleteAccountRequest,
        onSuccess: () => {
            queryClient.removeQueries({ queryKey: QUERY_KEYS.me });
            setGuest();
            router.navigate({ to: "/login" });
        },
    });
}

export function useUnlinkSocialAccount() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: unlinkSocialAccountRequest,
        onSuccess: (user) => {
            setAuthenticated(user);
            queryClient.setQueryData(QUERY_KEYS.me, user);
        },
    });
}
