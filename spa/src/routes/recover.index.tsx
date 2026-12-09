import { createFileRoute } from "@tanstack/react-router";

import { RecoverPage } from "@/features/access/pages/RecoverPage";

export const Route = createFileRoute("/recover/")({
    component: RecoverPage,
});
