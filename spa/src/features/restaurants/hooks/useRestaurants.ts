import { queryOptions, useQuery } from "@tanstack/react-query";

import { QUERY_KEYS } from "@/lib/constants";

import { fetchRestaurant, fetchRestaurants } from "../api/restaurants";

export const restaurantsQuery = queryOptions({
    queryKey: QUERY_KEYS.restaurants,
    queryFn: () => fetchRestaurants(),
    staleTime: 30_000,
});

export const restaurantQuery = (id: string) =>
    queryOptions({
        queryKey: QUERY_KEYS.restaurant(id),
        queryFn: () => fetchRestaurant(id),
        staleTime: 30_000,
    });

export function useRestaurants() {
    return useQuery(restaurantsQuery);
}

export function useRestaurant(id: string) {
    return useQuery(restaurantQuery(id));
}
