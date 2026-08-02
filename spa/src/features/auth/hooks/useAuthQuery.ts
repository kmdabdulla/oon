import { queryOptions, useQuery } from "@tanstack/react-query";

import { fetchMe } from "@/features/auth/api/auth";
import { QUERY_KEYS } from "@/lib/constants";

export const meQuery = queryOptions({
    queryKey: QUERY_KEYS.me,
    queryFn: fetchMe,
    retry: false,
});

export function useAuthQuery() {
    return useQuery(meQuery);
}
