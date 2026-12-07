import { createFileRoute } from "@tanstack/react-router";

import { PublicSharePage } from "@/features/access/pages/PublicSharePage";

export const Route = createFileRoute("/s/$slug")({
    component: PublicSharePage,
});
