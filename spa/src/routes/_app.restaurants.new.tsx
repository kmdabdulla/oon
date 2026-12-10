import { createFileRoute } from "@tanstack/react-router";

import { AddRestaurantPage } from "@/features/restaurants/pages/AddRestaurantPage";

export const Route = createFileRoute("/_app/restaurants/new")({
    component: AddRestaurantPage,
});
