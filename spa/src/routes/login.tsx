import { createFileRoute, redirect } from "@tanstack/react-router";

import { LoginPage } from "@/features/auth/pages/LoginPage";
import { authStore } from "@/features/auth/store";
import { AuthLayout } from "@/layouts/AuthLayout";

export const Route = createFileRoute("/login")({
    beforeLoad: () => {
        if (authStore.state.status === "authenticated") {
            throw redirect({ to: "/" });
        }
    },
    component: () => (
        <AuthLayout>
            <LoginPage />
        </AuthLayout>
    ),
});
