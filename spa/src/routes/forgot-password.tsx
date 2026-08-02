import { createFileRoute, redirect } from "@tanstack/react-router";

import { ForgotPasswordPage } from "@/features/auth/pages/ForgotPasswordPage";
import { authStore } from "@/features/auth/store";
import { AuthLayout } from "@/layouts/AuthLayout";

export const Route = createFileRoute("/forgot-password")({
    beforeLoad: () => {
        if (authStore.state.status === "authenticated") {
            throw redirect({ to: "/" });
        }
    },
    component: () => (
        <AuthLayout>
            <ForgotPasswordPage className="mx-auto w-full max-w-sm" />
        </AuthLayout>
    ),
});
