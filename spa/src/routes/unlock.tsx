import { createFileRoute, redirect } from "@tanstack/react-router";

import { accessStore } from "@/features/access/store";
import { UnlockPage } from "@/features/access/pages/UnlockPage";

export const Route = createFileRoute("/unlock")({
    beforeLoad: () => {
        if (accessStore.state.status === "ready") {
            throw redirect({ to: "/" });
        }
    },
    component: UnlockPage,
});
