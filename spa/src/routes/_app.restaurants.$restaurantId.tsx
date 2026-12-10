import { createFileRoute } from "@tanstack/react-router";

import { RestaurantDetailPage } from "@/features/restaurants/pages/RestaurantDetailPage";

export const Route = createFileRoute("/_app/restaurants/$restaurantId")({
    component: RestaurantDetailPage,
});
