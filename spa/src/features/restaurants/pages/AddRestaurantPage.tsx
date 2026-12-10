import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeftIcon, SearchIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { normalizeError } from "@/lib/errors/apiError";

import { RestaurantForm } from "../components/RestaurantForm";
import type { RestaurantFormValues } from "../components/RestaurantForm";
import { RestaurantSearch } from "../components/RestaurantSearch";
import { useCreateRestaurant } from "../hooks/useRestaurantMutations";
import type { PlaceDetails } from "../types";

export function AddRestaurantPage() {
    const navigate = useNavigate();
    const create = useCreateRestaurant();
    const [selected, setSelected] = useState<PlaceDetails | null>(null);
    const [manual, setManual] = useState(false);
    const error = create.error ? normalizeError(create.error).message : null;

    const searching = selected === null && !manual;

    const selectPlace = (details: PlaceDetails) => {
        setSelected(details);
        setManual(true);
    };

    const reset = () => {
        setSelected(null);
        setManual(false);
        create.reset();
    };

    return (
        <>
            <div className="flex flex-col gap-3">
                <Link
                    to="/dashboard"
                    className="text-muted-foreground hover:text-foreground flex w-fit items-center gap-1 text-xs"
                >
                    <ArrowLeftIcon className="size-3" />
                    Back to journal
                </Link>
                <div className="flex flex-col gap-1">
                    <h1 className="font-heading text-xl font-medium">
                        Add a restaurant
                    </h1>
                    <p className="text-muted-foreground text-sm">
                        Search Google for the place, or add it yourself.
                    </p>
                </div>
            </div>

            {searching ? (
                <Card className="max-w-2xl">
                    <CardHeader>
                        <CardTitle>Find the restaurant</CardTitle>
                        <CardDescription>
                            Start typing a name or address. Picking a result
                            fills in the details for you.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-4">
                        <RestaurantSearch onSelect={selectPlace} />

                        <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            className="w-fit"
                            onClick={() => setManual(true)}
                        >
                            <SearchIcon />
                            Can&apos;t find it? Add it manually
                        </Button>
                    </CardContent>
                </Card>
            ) : (
                <Card className="max-w-2xl">
                    <CardHeader>
                        <CardTitle>
                            {selected ? "Check the details" : "New restaurant"}
                        </CardTitle>
                        <CardDescription>
                            {selected
                                ? "Adjust anything Google got wrong, then save."
                                : "Fill in what you know. Only the name is required."}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <RestaurantForm
                            key={selected?.place_id ?? "manual"}
                            initial={initialValues(selected)}
                            isPending={create.isPending}
                            error={error}
                            submitLabel="Save restaurant"
                            onCancel={reset}
                            onSubmit={(values) => {
                                create.mutate(
                                    {
                                        ...values,
                                        google_place_id:
                                            selected?.place_id ?? null,
                                    },
                                    {
                                        onSuccess: (restaurant) => {
                                            void navigate({
                                                to: "/restaurants/$restaurantId",
                                                params: {
                                                    restaurantId: restaurant.id,
                                                },
                                            });
                                        },
                                    },
                                );
                            }}
                        />
                    </CardContent>
                </Card>
            )}
        </>
    );
}

function initialValues(
    details: PlaceDetails | null,
): Partial<RestaurantFormValues> {
    if (!details) {
        return {};
    }

    return {
        name: details.name,
        formatted_address: details.formatted_address ?? "",
        city: details.city ?? "",
        country: details.country ?? "",
        cuisine: details.cuisine ?? "",
        website_url: details.website_url ?? "",
    };
}
