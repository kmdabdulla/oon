import { createFileRoute } from "@tanstack/react-router";

import { JournalPage } from "@/features/restaurants/pages/JournalPage";

export const Route = createFileRoute("/_app/dashboard")({
    component: JournalPage,
});
