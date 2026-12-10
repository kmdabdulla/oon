import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
    BookOpenIcon,
    PlusIcon,
    SearchIcon,
    StarIcon,
    UtensilsIcon,
} from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useUser } from "@/features/access/store";
import { normalizeError } from "@/lib/errors/apiError";
import { cn } from "@/lib/utils";

import { RestaurantStatusBadge } from "../components/RestaurantStatusBadge";
import { useRestaurants } from "../hooks/useRestaurants";
import type { Restaurant, RestaurantStatus } from "../types";

type StatusFilter = "all" | RestaurantStatus;

const statusFilters: { value: StatusFilter; label: string }[] = [
    { value: "all", label: "All" },
    { value: "visited", label: "Tried" },
    { value: "wishlist", label: "Want to try" },
];

export function JournalPage() {
    const user = useUser();
    const restaurants = useRestaurants();
    const [query, setQuery] = useState("");
    const [status, setStatus] = useState<StatusFilter>("all");

    const all = useMemo(() => restaurants.data ?? [], [restaurants.data]);

    const stats = useMemo(
        () => ({
            total: all.length,
            visited: all.filter((restaurant) => restaurant.status === "visited")
                .length,
            wishlist: all.filter(
                (restaurant) => restaurant.status === "wishlist",
            ).length,
            dishes: all.reduce(
                (total, restaurant) => total + (restaurant.dishes_count ?? 0),
                0,
            ),
        }),
        [all],
    );

    const visible = useMemo(() => {
        const search = query.trim().toLowerCase();

        return all.filter((restaurant) => {
            if (status !== "all" && restaurant.status !== status) {
                return false;
            }

            if (search === "") {
                return true;
            }

            return [
                restaurant.name,
                restaurant.city,
                restaurant.country,
                restaurant.cuisine,
                restaurant.formatted_address,
            ]
                .filter(Boolean)
                .some((value) => value!.toLowerCase().includes(search));
        });
    }, [all, query, status]);

    return (
        <>
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-col gap-1">
                    <h1 className="font-heading text-xl font-medium">
                        Your journal
                    </h1>
                    <p className="text-muted-foreground text-sm">
                        {user?.name ?? "My food journal"}
                    </p>
                </div>
                <Link
                    to="/restaurants/new"
                    className={buttonVariants({
                        size: "sm",
                        className: "w-fit",
                    })}
                >
                    <PlusIcon />
                    Add restaurant
                </Link>
            </div>

            {!user?.has_username && (
                <Card className="max-w-2xl">
                    <CardHeader>
                        <CardTitle>Keep this journal safe</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-muted-foreground max-w-md text-sm">
                            This journal currently lives only in this browser.
                            Add a private username and recovery email to open it
                            on another device.
                        </p>
                        <Link
                            to="/settings"
                            className={buttonVariants({
                                variant: "outline",
                                size: "sm",
                                className: "w-fit",
                            })}
                        >
                            Save access
                        </Link>
                    </CardContent>
                </Card>
            )}

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <Stat
                    label="Restaurants"
                    value={stats.total}
                    icon={<BookOpenIcon />}
                />
                <Stat
                    label="Tried"
                    value={stats.visited}
                    icon={<UtensilsIcon />}
                />
                <Stat
                    label="Want to try"
                    value={stats.wishlist}
                    icon={<StarIcon />}
                />
                <Stat
                    label="Dishes"
                    value={stats.dishes}
                    icon={<UtensilsIcon />}
                />
            </div>

            <Card>
                <CardContent className="flex flex-col gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                        <div className="relative min-w-0 flex-1 sm:max-w-xs">
                            <SearchIcon className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2" />
                            <Input
                                value={query}
                                onChange={(event) =>
                                    setQuery(event.target.value)
                                }
                                placeholder="Search your restaurants…"
                                className="pl-8"
                                aria-label="Search your restaurants"
                            />
                        </div>

                        <div className="bg-muted flex items-center gap-0.5 rounded-md p-0.5">
                            {statusFilters.map((filter) => (
                                <button
                                    key={filter.value}
                                    type="button"
                                    onClick={() => setStatus(filter.value)}
                                    className={cn(
                                        "rounded-sm px-2 py-1 text-xs transition-colors",
                                        status === filter.value
                                            ? "bg-background text-foreground shadow-sm"
                                            : "text-muted-foreground hover:text-foreground",
                                    )}
                                >
                                    {filter.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {restaurants.isPending ? (
                        <RestaurantSkeletons />
                    ) : restaurants.isError ? (
                        <p className="text-destructive py-6 text-sm">
                            {normalizeError(restaurants.error).message}
                        </p>
                    ) : all.length === 0 ? (
                        <EmptyJournal />
                    ) : visible.length === 0 ? (
                        <p className="text-muted-foreground py-10 text-center text-sm">
                            No restaurants match your search.
                        </p>
                    ) : (
                        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                            {visible.map((restaurant) => (
                                <RestaurantCard
                                    key={restaurant.id}
                                    restaurant={restaurant}
                                />
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </>
    );
}

function Stat({
    label,
    value,
    icon,
}: {
    label: string;
    value: number;
    icon: ReactNode;
}) {
    return (
        <div className="border-border flex items-center gap-3 rounded-lg border p-3">
            <div className="bg-muted text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-md [&_svg]:size-4">
                {icon}
            </div>
            <div className="flex min-w-0 flex-col">
                <span className="text-lg leading-tight font-medium">
                    {value}
                </span>
                <span className="text-muted-foreground truncate text-xs">
                    {label}
                </span>
            </div>
        </div>
    );
}

function RestaurantCard({ restaurant }: { restaurant: Restaurant }) {
    return (
        <Link
            to="/restaurants/$restaurantId"
            params={{ restaurantId: restaurant.id }}
            className="bg-card ring-foreground/10 hover:bg-muted/40 flex flex-col gap-2 rounded-lg p-3 ring-1 transition-colors"
        >
            <div className="flex items-start justify-between gap-2">
                <span className="font-medium">{restaurant.name}</span>
                <RestaurantStatusBadge
                    status={restaurant.status}
                    label={restaurant.status_label}
                />
            </div>

            <span className="text-muted-foreground text-xs">
                {[restaurant.cuisine, restaurant.city]
                    .filter(Boolean)
                    .join(" · ") || "No details yet"}
            </span>

            <span className="text-muted-foreground mt-auto flex items-center gap-1 text-xs">
                <UtensilsIcon className="size-3" />
                {restaurant.dishes_count ?? 0}{" "}
                {(restaurant.dishes_count ?? 0) === 1 ? "dish" : "dishes"}
            </span>
        </Link>
    );
}

function EmptyJournal() {
    return (
        <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
            <div className="bg-muted text-muted-foreground flex size-10 items-center justify-center rounded-full">
                <UtensilsIcon className="size-5" />
            </div>
            <div className="flex flex-col gap-1">
                <h2 className="text-base font-semibold">
                    Your journal is empty
                </h2>
                <p className="text-muted-foreground max-w-sm text-sm">
                    Add the first restaurant you tried, then keep track of the
                    dishes worth ordering again.
                </p>
            </div>
            <Link
                to="/restaurants/new"
                className={buttonVariants({
                    size: "sm",
                    className: "w-fit",
                })}
            >
                <PlusIcon />
                Add your first restaurant
            </Link>
        </div>
    );
}

function RestaurantSkeletons() {
    return (
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((item) => (
                <div
                    key={item}
                    className="border-border flex flex-col gap-2 rounded-lg border p-3"
                >
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-3 w-1/2" />
                    <Skeleton className="mt-2 h-3 w-1/4" />
                </div>
            ))}
        </div>
    );
}
