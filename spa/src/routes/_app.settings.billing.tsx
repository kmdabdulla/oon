import { createFileRoute } from "@tanstack/react-router";

import { BillingPage } from "@/features/settings/pages/BillingPage";

export const Route = createFileRoute("/_app/settings/billing")({
    component: BillingPage,
});
