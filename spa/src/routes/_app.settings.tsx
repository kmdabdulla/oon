import { createFileRoute } from "@tanstack/react-router";

import { AccessSettingsPage } from "@/features/access/pages/AccessSettingsPage";

export const Route = createFileRoute("/_app/settings")({
    component: AccessSettingsPage,
});
