import { createFileRoute, redirect } from "@tanstack/react-router";

import { accessStore } from "@/features/access/store";
import { RecoverPage } from "@/features/access/pages/RecoverPage";

export const Route = createFileRoute("/recover")({
    beforeLoad: () => {
        if (accessStore.state.status === "ready") {
            throw redirect({ to: "/" });
        }
    },
    component: RecoverPage,
});
