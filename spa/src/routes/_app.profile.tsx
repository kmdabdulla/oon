import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { ProfilePage } from "@/features/profile/pages/ProfilePage";

export const Route = createFileRoute("/_app/profile")({
    validateSearch: z.object({
        verified: z.coerce.string().optional(),
        verification: z.coerce.string().optional(),
        linked: z.coerce.string().optional(),
        error: z.coerce.string().optional(),
    }),
    component: ProfilePage,
});
