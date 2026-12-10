export type RestaurantStatus = "visited" | "wishlist";

export interface Dish {
    id: string;
    name: string;
    notes: string | null;
    tags: string[];
    rating: number | null;
    created_at: string;
}

export interface Restaurant {
    id: string;
    google_place_id: string | null;
    name: string;
    formatted_address: string | null;
    city: string | null;
    country: string | null;
    cuisine: string | null;
    website_url: string | null;
    status: RestaurantStatus;
    status_label: string;
    notes: string | null;
    dishes_count?: number;
    dishes?: Dish[];
    created_at: string;
}

export interface PublicDish {
    id: string;
    name: string;
    tags: string[];
    rating: number | null;
}

export interface PublicRestaurant {
    id: string;
    name: string;
    formatted_address: string | null;
    city: string | null;
    country: string | null;
    cuisine: string | null;
    website_url: string | null;
    status: RestaurantStatus;
    status_label: string;
    dishes: PublicDish[];
}

export interface PublicWorkspace {
    name: string;
    restaurants: PublicRestaurant[];
}

export interface RestaurantPayload {
    google_place_id?: string | null;
    name: string;
    formatted_address?: string | null;
    city?: string | null;
    country?: string | null;
    cuisine?: string | null;
    website_url?: string | null;
    status: RestaurantStatus;
    notes?: string | null;
}

export interface DishPayload {
    name: string;
    notes?: string | null;
    tags: string[];
    rating: number | null;
}

export interface PlaceSuggestion {
    place_id: string;
    description: string;
    main_text: string;
    secondary_text: string | null;
}

export interface PlaceDetails {
    place_id: string;
    name: string;
    formatted_address: string | null;
    city: string | null;
    country: string | null;
    cuisine: string | null;
    website_url: string | null;
}
