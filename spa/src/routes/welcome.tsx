import { createFileRoute, redirect } from "@tanstack/react-router";

import { accessStore } from "@/features/access/store";
import { WelcomePage } from "@/features/access/pages/WelcomePage";

export const Route = createFileRoute("/welcome")({
    beforeLoad: () => {
        if (accessStore.state.status === "ready") {
            throw redirect({ to: "/" });
        }
    },
    component: WelcomePage,
});
