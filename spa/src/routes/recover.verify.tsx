import { createFileRoute } from "@tanstack/react-router";

import { RecoverVerifyPage } from "@/features/access/pages/RecoverVerifyPage";

export const Route = createFileRoute("/recover/verify")({
    validateSearch: (search: Record<string, unknown>) => ({
        token: typeof search.token === "string" ? search.token : "",
    }),
    component: RecoverVerifyPage,
});
