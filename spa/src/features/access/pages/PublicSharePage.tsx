import { Link, useParams } from "@tanstack/react-router";
import { GlobeIcon, MapPinIcon, UtensilsIcon } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { RestaurantStatusBadge } from "@/features/restaurants/components/RestaurantStatusBadge";
import { StarRating } from "@/features/restaurants/components/StarRating";
import type {
    PublicDish,
    PublicRestaurant,
} from "@/features/restaurants/types";
import { normalizeError } from "@/lib/errors/apiError";

import { usePublicWorkspace } from "../hooks/useAccessQuery";

export function PublicSharePage() {
    const { slug } = useParams({ from: "/s/$slug" });
    const workspace = usePublicWorkspace(slug);

    if (workspace.isPending) {
        return (
            <main className="flex min-h-dvh items-center justify-center p-6">
                <p className="text-muted-foreground text-sm">
                    Loading shared journal…
                </p>
            </main>
        );
    }

    if (workspace.isError || !workspace.data) {
        return (
            <main className="flex min-h-dvh items-center justify-center p-6">
                <div className="flex max-w-sm flex-col items-center gap-3 text-center">
                    <h1 className="font-heading text-xl font-medium">
                        This share link is not available
                    </h1>
                    <p className="text-muted-foreground text-sm">
                        {normalizeError(workspace.error).status === 404
                            ? "The link may have been disabled or rotated."
                            : "We could not load this journal."}
                    </p>
                    <Link
                        to="/welcome"
                        className={buttonVariants({
                            variant: "outline",
                            className: "w-fit",
                        })}
                    >
                        Start your own journal
                    </Link>
                </div>
            </main>
        );
    }

    const { name, restaurants } = workspace.data;
    const dishCount = restaurants.reduce(
        (total, restaurant) => total + restaurant.dishes.length,
        0,
    );

    return (
        <main className="flex min-h-dvh justify-center p-6">
            <div className="flex w-full max-w-3xl flex-col gap-6 pt-10 pb-16">
                <div className="flex flex-col gap-2">
                    <p className="text-muted-foreground text-xs tracking-wide uppercase">
                        Shared food journal
                    </p>
                    <h1 className="font-heading text-3xl font-medium">
                        {name}
                    </h1>
                    <p className="text-muted-foreground text-sm">
                        {restaurants.length}{" "}
                        {restaurants.length === 1
                            ? "restaurant"
                            : "restaurants"}{" "}
                        · {dishCount} {dishCount === 1 ? "dish" : "dishes"}
                    </p>
                </div>

                {restaurants.length === 0 ? (
                    <div className="border-border flex min-h-60 flex-col items-center justify-center gap-2 rounded-xl border border-dashed p-8 text-center">
                        <h2 className="text-lg font-semibold">
                            No entries yet
                        </h2>
                        <p className="text-muted-foreground max-w-sm text-sm">
                            Restaurants and dishes will appear here once they
                            are added.
                        </p>
                    </div>
                ) : (
                    <div className="flex flex-col gap-3">
                        {restaurants.map((restaurant) => (
                            <PublicRestaurantCard
                                key={restaurant.id}
                                restaurant={restaurant}
                            />
                        ))}
                    </div>
                )}

                <Link
                    to="/welcome"
                    className={buttonVariants({
                        variant: "outline",
                        className: "w-fit",
                    })}
                >
                    Start your own journal
                </Link>
            </div>
        </main>
    );
}

function PublicRestaurantCard({
    restaurant,
}: {
    restaurant: PublicRestaurant;
}) {
    return (
        <section className="bg-card ring-foreground/10 flex flex-col gap-3 rounded-lg p-4 ring-1">
            <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex min-w-0 flex-col gap-1">
                    <h2 className="font-heading text-base font-medium">
                        {restaurant.name}
                    </h2>
                    <p className="text-muted-foreground text-xs">
                        {[
                            restaurant.cuisine,
                            restaurant.city,
                            restaurant.country,
                        ]
                            .filter(Boolean)
                            .join(" · ") || "No details"}
                    </p>
                </div>
                <RestaurantStatusBadge
                    status={restaurant.status}
                    label={restaurant.status_label}
                />
            </div>

            {restaurant.formatted_address && (
                <p className="text-muted-foreground flex items-start gap-1.5 text-xs">
                    <MapPinIcon className="mt-0.5 size-3 shrink-0" />
                    {restaurant.formatted_address}
                </p>
            )}

            {restaurant.website_url && (
                <a
                    href={restaurant.website_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-primary flex w-fit items-center gap-1.5 text-xs underline-offset-4 hover:underline"
                >
                    <GlobeIcon className="size-3" />
                    Website
                </a>
            )}

            {restaurant.dishes.length === 0 ? (
                <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
                    <UtensilsIcon className="size-3" />
                    No dishes logged yet.
                </p>
            ) : (
                <ul className="flex flex-col gap-2">
                    {restaurant.dishes.map((dish) => (
                        <PublicDishRow key={dish.id} dish={dish} />
                    ))}
                </ul>
            )}
        </section>
    );
}

function PublicDishRow({ dish }: { dish: PublicDish }) {
    return (
        <li className="border-border flex flex-col gap-1 border-t pt-2 first:border-t-0 first:pt-0">
            <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm">{dish.name}</span>
                {dish.rating !== null && (
                    <StarRating value={dish.rating} readOnly />
                )}
            </div>
            {dish.tags.length > 0 && (
                <div className="flex flex-wrap gap-1">
                    {dish.tags.map((tag) => (
                        <span
                            key={tag}
                            className="bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-[0.6875rem]"
                        >
                            {tag}
                        </span>
                    ))}
                </div>
            )}
        </li>
    );
}
