import { useState } from "react";
import { LoaderCircleIcon, SearchIcon, StoreIcon } from "lucide-react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

import { useDebouncedPlaces } from "../hooks/usePlaces";
import type { PlaceDetails, PlaceSuggestion } from "../types";

interface RestaurantSearchProps {
    onSelect: (details: PlaceDetails) => void;
    disabled?: boolean;
}

export function RestaurantSearch({
    onSelect,
    disabled = false,
}: RestaurantSearchProps) {
    const [query, setQuery] = useState("");
    const [resolving, setResolving] = useState<string | null>(null);
    const [open, setOpen] = useState(false);
    const places = useDebouncedPlaces();

    const search = (value: string) => {
        setQuery(value);
        setOpen(true);
        places.search(value);
    };

    const choose = async (suggestion: PlaceSuggestion) => {
        setResolving(suggestion.place_id);
        setOpen(false);

        try {
            const details = await places.resolve(suggestion.place_id);

            setQuery(details.name);
            onSelect(details);
        } catch {
            // The hook exposes the failure through places.error.
        } finally {
            setResolving(null);
        }
    };

    const showResults =
        open && query.trim().length >= 2 && places.suggestions.length > 0;

    return (
        <div className="relative flex max-w-md flex-col gap-2">
            <div className="relative">
                <SearchIcon className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2" />
                <Input
                    value={query}
                    onChange={(event) => search(event.target.value)}
                    onFocus={() => setOpen(true)}
                    onBlur={() => {
                        window.setTimeout(() => setOpen(false), 150);
                    }}
                    placeholder="Search a restaurant by name or address…"
                    autoComplete="off"
                    spellCheck={false}
                    disabled={disabled || resolving !== null}
                    className="pl-8"
                    aria-label="Search restaurants on Google"
                />
                {(places.loading || resolving !== null) && (
                    <LoaderCircleIcon className="text-muted-foreground absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 animate-spin" />
                )}
            </div>

            {showResults && (
                <ul className="bg-popover text-popover-foreground ring-foreground/10 absolute top-full z-20 mt-1 flex max-h-72 w-full flex-col overflow-y-auto rounded-md p-1 shadow-md ring-1">
                    {places.suggestions.map((suggestion) => (
                        <li key={suggestion.place_id}>
                            <button
                                type="button"
                                className={cn(
                                    "hover:bg-muted flex w-full items-start gap-2 rounded-sm px-2 py-1.5 text-left text-sm transition-colors",
                                    resolving === suggestion.place_id &&
                                        "opacity-50",
                                )}
                                onMouseDown={(event) => event.preventDefault()}
                                onClick={() => void choose(suggestion)}
                            >
                                <StoreIcon className="text-muted-foreground mt-0.5 size-3.5 shrink-0" />
                                <span className="flex min-w-0 flex-col">
                                    <span className="truncate font-medium">
                                        {suggestion.main_text}
                                    </span>
                                    {suggestion.secondary_text && (
                                        <span className="text-muted-foreground truncate text-xs">
                                            {suggestion.secondary_text}
                                        </span>
                                    )}
                                </span>
                            </button>
                        </li>
                    ))}
                </ul>
            )}

            {places.error && (
                <p className="text-destructive text-xs">{places.error}</p>
            )}
        </div>
    );
}
