import { useMutation, useQueryClient } from "@tanstack/react-query";

import { setAuthenticated } from "@/features/auth/store";
import { updateSettings as updateSettingsRequest } from "@/features/settings/api/settings";
import { QUERY_KEYS } from "@/lib/constants";

export function useUpdateSettings() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: updateSettingsRequest,
        onSuccess: (user) => {
            setAuthenticated(user);
            queryClient.setQueryData(QUERY_KEYS.me, user);
        },
    });
}
