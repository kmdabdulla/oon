import { createFileRoute, redirect } from "@tanstack/react-router";

import { accessStore } from "@/features/access/store";
import { AppLayout } from "@/layouts/AppLayout";

export const Route = createFileRoute("/_app")({
    beforeLoad: () => {
        if (accessStore.state.status === "ready") {
            return;
        }

        throw redirect({
            to:
                accessStore.state.status === "welcome"
                    ? "/welcome"
                    : "/unlock",
        });
    },
    component: () => <AppLayout />,
});
