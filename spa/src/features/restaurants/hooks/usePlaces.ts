import { useCallback, useEffect, useRef, useState } from "react";

import { normalizeError } from "@/lib/errors/apiError";

import { fetchPlaceAutocomplete, fetchPlaceDetails } from "../api/restaurants";
import type { PlaceDetails, PlaceSuggestion } from "../types";

const DEBOUNCE_MS = 300;

export function usePlaces() {
    const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const requestSeq = useRef(0);

    const search = useCallback((query: string) => {
        const trimmed = query.trim();

        if (trimmed.length < 2) {
            requestSeq.current += 1;
            setSuggestions([]);
            setError(null);

            return;
        }

        const seq = ++requestSeq.current;

        setLoading(true);

        fetchPlaceAutocomplete(trimmed)
            .then((results) => {
                if (seq !== requestSeq.current) {
                    return;
                }

                setSuggestions(results);
                setError(null);
            })
            .catch((searchError: unknown) => {
                if (seq !== requestSeq.current) {
                    return;
                }

                setSuggestions([]);
                setError(normalizeError(searchError).message);
            })
            .finally(() => {
                if (seq === requestSeq.current) {
                    setLoading(false);
                }
            });
    }, []);

    const resolve = useCallback(
        async (placeId: string): Promise<PlaceDetails> => {
            try {
                const details = await fetchPlaceDetails(placeId);

                requestSeq.current += 1;
                setSuggestions([]);
                setError(null);

                return details;
            } catch (detailsError) {
                setError(normalizeError(detailsError).message);

                throw detailsError;
            }
        },
        [],
    );

    return { suggestions, loading, error, search, resolve };
}

export function useDebouncedPlaces() {
    const places = usePlaces();
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(
        () => () => {
            if (timerRef.current) {
                clearTimeout(timerRef.current);
            }
        },
        [],
    );

    const search = useCallback(
        (query: string) => {
            if (timerRef.current) {
                clearTimeout(timerRef.current);
            }

            timerRef.current = setTimeout(() => {
                timerRef.current = null;
                places.search(query);
            }, DEBOUNCE_MS);
        },
        [places],
    );

    return { ...places, search };
}
