import { useMutation, useQueryClient } from "@tanstack/react-query";

import { QUERY_KEYS } from "@/lib/constants";

import {
    createDish,
    createRestaurant,
    deleteDish,
    deleteRestaurant,
    updateDish,
    updateRestaurant,
} from "../api/restaurants";
import type { DishPayload, RestaurantPayload } from "../types";

export function useCreateRestaurant() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: createRestaurant,
        onSuccess: () => {
            void queryClient.invalidateQueries({
                queryKey: QUERY_KEYS.restaurants,
            });
        },
    });
}

export function useUpdateRestaurant() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({
            id,
            payload,
        }: {
            id: string;
            payload: RestaurantPayload;
        }) => updateRestaurant(id, payload),
        onSuccess: (restaurant) => {
            void queryClient.invalidateQueries({
                queryKey: QUERY_KEYS.restaurant(restaurant.id),
            });
            void queryClient.invalidateQueries({
                queryKey: QUERY_KEYS.restaurants,
            });
        },
    });
}

export function useDeleteRestaurant() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: deleteRestaurant,
        onSuccess: (_, id) => {
            queryClient.removeQueries({
                queryKey: QUERY_KEYS.restaurant(id),
            });
            void queryClient.invalidateQueries({
                queryKey: QUERY_KEYS.restaurants,
            });
        },
    });
}

export function useCreateDish(restaurantId: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: DishPayload) => createDish(restaurantId, payload),
        onSuccess: () => {
            void queryClient.invalidateQueries({
                queryKey: QUERY_KEYS.restaurant(restaurantId),
            });
            void queryClient.invalidateQueries({
                queryKey: QUERY_KEYS.restaurants,
            });
        },
    });
}

export function useUpdateDish(restaurantId: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, payload }: { id: string; payload: DishPayload }) =>
            updateDish(id, payload),
        onSuccess: () => {
            void queryClient.invalidateQueries({
                queryKey: QUERY_KEYS.restaurant(restaurantId),
            });
        },
    });
}

export function useDeleteDish(restaurantId: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: deleteDish,
        onSuccess: () => {
            void queryClient.invalidateQueries({
                queryKey: QUERY_KEYS.restaurant(restaurantId),
            });
            void queryClient.invalidateQueries({
                queryKey: QUERY_KEYS.restaurants,
            });
        },
    });
}
