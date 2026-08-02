import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod";

import { ResetPasswordPage } from "@/features/auth/pages/ResetPasswordPage";
import { authStore } from "@/features/auth/store";
import { AuthLayout } from "@/layouts/AuthLayout";

export const Route = createFileRoute("/reset-password")({
    validateSearch: z.object({
        token: z.string().optional(),
    }),
    beforeLoad: () => {
        if (authStore.state.status === "authenticated") {
            throw redirect({ to: "/" });
        }
    },
    component: function ResetPasswordRouteComponent() {
        const { token } = Route.useSearch();

        return (
            <AuthLayout>
                <ResetPasswordPage
                    token={token}
                    className="mx-auto w-full max-w-sm"
                />
            </AuthLayout>
        );
    },
});
