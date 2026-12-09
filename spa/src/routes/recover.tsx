import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { accessStore } from "@/features/access/store";

export const Route = createFileRoute("/recover")({
    beforeLoad: () => {
        if (accessStore.state.status === "ready") {
            throw redirect({ to: "/" });
        }
    },
    component: () => <Outlet />,
});
