import { createRootRouteWithContext, Outlet } from "@tanstack/react-router";
import type { QueryClient } from "@tanstack/react-query";

import { fetchCsrfCookie } from "@/features/auth/api/auth";
import { meQuery } from "@/features/auth/hooks/useAuthQuery";
import { authStore, setAuthenticated, setGuest } from "@/features/auth/store";
import { normalizeError } from "@/lib/errors/apiError";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()(
    {
        beforeLoad: async ({ context }) => {
            if (authStore.state.status !== "idle") {
                return;
            }

            authStore.setState((state) => ({ ...state, status: "loading" }));

            try {
                await fetchCsrfCookie();
                const user = await context.queryClient.ensureQueryData(meQuery);
                setAuthenticated(user);
            } catch (error) {
                setGuest();

                if (normalizeError(error).status !== 401) {
                    console.error("Failed to bootstrap session:", error);
                }
            }
        },
        component: () => <Outlet />,
    },
);
