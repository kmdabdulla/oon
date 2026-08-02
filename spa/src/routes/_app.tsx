import { createFileRoute, redirect } from "@tanstack/react-router";

import { authStore } from "@/features/auth/store";
import { AppLayout } from "@/layouts/AppLayout";

export const Route = createFileRoute("/_app")({
    beforeLoad: () => {
        if (authStore.state.status !== "authenticated") {
            throw redirect({ to: "/login" });
        }
    },
    component: () => <AppLayout />,
});
