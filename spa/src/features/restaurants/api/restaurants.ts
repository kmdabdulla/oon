import { apiClient } from "@/config/axios";
import type { ApiResponse } from "@/types/api";

import type {
    Dish,
    DishPayload,
    PlaceDetails,
    PlaceSuggestion,
    Restaurant,
    RestaurantPayload,
} from "../types";

interface RestaurantFilters {
    q?: string;
    status?: string;
    cuisine?: string;
}

export async function fetchRestaurants(
    filters: RestaurantFilters = {},
): Promise<Restaurant[]> {
    const response = await apiClient.get<ApiResponse<Restaurant[]>>(
        "/api/restaurants",
        { params: filters },
    );

    return response.data.data;
}

export async function fetchRestaurant(id: string): Promise<Restaurant> {
    const response = await apiClient.get<ApiResponse<Restaurant>>(
        `/api/restaurants/${id}`,
    );

    return response.data.data;
}

export async function createRestaurant(
    payload: RestaurantPayload,
): Promise<Restaurant> {
    const response = await apiClient.post<ApiResponse<Restaurant>>(
        "/api/restaurants",
        payload,
    );

    return response.data.data;
}

export async function updateRestaurant(
    id: string,
    payload: RestaurantPayload,
): Promise<Restaurant> {
    const response = await apiClient.put<ApiResponse<Restaurant>>(
        `/api/restaurants/${id}`,
        payload,
    );

    return response.data.data;
}

export async function deleteRestaurant(id: string): Promise<void> {
    await apiClient.delete(`/api/restaurants/${id}`);
}

export async function createDish(
    restaurantId: string,
    payload: DishPayload,
): Promise<Dish> {
    const response = await apiClient.post<ApiResponse<Dish>>(
        `/api/restaurants/${restaurantId}/dishes`,
        payload,
    );

    return response.data.data;
}

export async function updateDish(
    id: string,
    payload: DishPayload,
): Promise<Dish> {
    const response = await apiClient.put<ApiResponse<Dish>>(
        `/api/dishes/${id}`,
        payload,
    );

    return response.data.data;
}

export async function deleteDish(id: string): Promise<void> {
    await apiClient.delete(`/api/dishes/${id}`);
}

export async function fetchPlaceAutocomplete(
    query: string,
): Promise<PlaceSuggestion[]> {
    const response = await apiClient.post<ApiResponse<PlaceSuggestion[]>>(
        "/api/places/autocomplete",
        { query },
    );

    return response.data.data;
}

export async function fetchPlaceDetails(
    placeId: string,
): Promise<PlaceDetails> {
    const response = await apiClient.post<ApiResponse<PlaceDetails>>(
        "/api/places/details",
        { place_id: placeId },
    );

    return response.data.data;
}
