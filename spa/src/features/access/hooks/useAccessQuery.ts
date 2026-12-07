import { queryOptions, useQuery } from "@tanstack/react-query";

import { QUERY_KEYS } from "@/lib/constants";

import {
    fetchPublicWorkspace,
    fetchSecurity,
    fetchSession,
    suggestUsername,
} from "../api/access";

export const sessionQuery = queryOptions({
    queryKey: QUERY_KEYS.session,
    queryFn: fetchSession,
    staleTime: 30_000,
    retry: false,
});

export const securityQuery = queryOptions({
    queryKey: QUERY_KEYS.security,
    queryFn: fetchSecurity,
    staleTime: 10_000,
    retry: false,
});

export function useSecurity() {
    return useQuery(securityQuery);
}

export function useUsernameSuggestion(enabled: boolean) {
    return useQuery({
        queryKey: QUERY_KEYS.usernameSuggestion,
        queryFn: suggestUsername,
        enabled,
        staleTime: Number.POSITIVE_INFINITY,
        retry: false,
    });
}

export function usePublicWorkspace(slug: string) {
    return useQuery({
        queryKey: QUERY_KEYS.publicWorkspace(slug),
        queryFn: () => fetchPublicWorkspace(slug),
        retry: false,
    });
}
