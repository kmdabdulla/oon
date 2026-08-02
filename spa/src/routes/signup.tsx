import { createFileRoute, redirect } from "@tanstack/react-router";

import { SignupPage } from "@/features/auth/pages/SignupPage";
import { authStore } from "@/features/auth/store";
import { AuthLayout } from "@/layouts/AuthLayout";

export const Route = createFileRoute("/signup")({
    beforeLoad: () => {
        if (authStore.state.status === "authenticated") {
            throw redirect({ to: "/" });
        }
    },
    component: () => (
        <AuthLayout>
            <SignupPage />
        </AuthLayout>
    ),
});
