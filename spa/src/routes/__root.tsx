import { createRootRouteWithContext, Outlet } from "@tanstack/react-router";
import type { QueryClient } from "@tanstack/react-query";

import { fetchCsrfCookie } from "@/features/access/api/access";
import { sessionQuery } from "@/features/access/hooks/useAccessQuery";
import {
    accessStore,
    setLoading,
    setReady,
    setWelcome,
} from "@/features/access/store";
import { normalizeError } from "@/lib/errors/apiError";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()(
    {
        beforeLoad: async ({ context }) => {
            if (accessStore.state.status !== "idle") {
                return;
            }

            setLoading();

            try {
                await fetchCsrfCookie();
                const session =
                    await context.queryClient.ensureQueryData(sessionQuery);

                if (session.status === "ready" && session.user) {
                    setReady(session.user);
                } else {
                    setWelcome();
                }
            } catch (error) {
                setWelcome();

                if (normalizeError(error).status !== 401) {
                    console.error("Failed to bootstrap session:", error);
                }
            }
        },
        component: () => <Outlet />,
    },
);
