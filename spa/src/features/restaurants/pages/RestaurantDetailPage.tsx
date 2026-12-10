import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import {
    ArrowLeftIcon,
    GlobeIcon,
    MapPinIcon,
    PencilIcon,
    PlusIcon,
    Trash2Icon,
    UtensilsIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Card,
    CardAction,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { normalizeError } from "@/lib/errors/apiError";
import { cn } from "@/lib/utils";

import { DishForm } from "../components/DishForm";
import { RestaurantForm } from "../components/RestaurantForm";
import { RestaurantStatusBadge } from "../components/RestaurantStatusBadge";
import { StarRating } from "../components/StarRating";
import {
    useDeleteDish,
    useDeleteRestaurant,
    useUpdateRestaurant,
} from "../hooks/useRestaurantMutations";
import { useRestaurant } from "../hooks/useRestaurants";
import type { Dish } from "../types";

export function RestaurantDetailPage() {
    const { restaurantId } = useParams({
        from: "/_app/restaurants/$restaurantId",
    });
    const navigate = useNavigate();
    const query = useRestaurant(restaurantId);
    const update = useUpdateRestaurant();
    const remove = useDeleteRestaurant();
    const removeDish = useDeleteDish(restaurantId);

    const [editing, setEditing] = useState(false);
    const [addingDish, setAddingDish] = useState(false);
    const [editingDishId, setEditingDishId] = useState<string | null>(null);
    const [confirmingDelete, setConfirmingDelete] = useState(false);
    const [confirmingDishId, setConfirmingDishId] = useState<string | null>(
        null,
    );
    const [tagFilter, setTagFilter] = useState<string | null>(null);

    const restaurant = query.data;

    const tags = useMemo(() => {
        const unique = new Set<string>();

        restaurant?.dishes?.forEach((dish) => {
            dish.tags.forEach((tag) => unique.add(tag));
        });

        return [...unique].sort();
    }, [restaurant?.dishes]);

    const activeTag = tagFilter && tags.includes(tagFilter) ? tagFilter : null;

    const dishes = useMemo(() => {
        const all = restaurant?.dishes ?? [];

        return activeTag
            ? all.filter((dish) => dish.tags.includes(activeTag))
            : all;
    }, [restaurant?.dishes, activeTag]);

    if (query.isPending) {
        return <DetailSkeleton />;
    }

    if (query.isError || !restaurant) {
        return (
            <div className="flex max-w-md flex-col gap-3">
                <h1 className="font-heading text-xl font-medium">
                    Restaurant not found
                </h1>
                <p className="text-muted-foreground text-sm">
                    {normalizeError(query.error).status === 404
                        ? "This entry may have been deleted."
                        : "We could not load this restaurant."}
                </p>
                <Link
                    to="/dashboard"
                    className="text-muted-foreground hover:text-foreground flex w-fit items-center gap-1 text-xs"
                >
                    <ArrowLeftIcon className="size-3" />
                    Back to journal
                </Link>
            </div>
        );
    }

    const removeRestaurant = () => {
        remove.mutate(restaurant.id, {
            onSuccess: () => {
                void navigate({ to: "/dashboard" });
            },
        });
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

                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex flex-col gap-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <h1 className="font-heading text-xl font-medium">
                                {restaurant.name}
                            </h1>
                            <RestaurantStatusBadge
                                status={restaurant.status}
                                label={restaurant.status_label}
                            />
                        </div>
                        <p className="text-muted-foreground text-sm">
                            {[
                                restaurant.cuisine,
                                restaurant.city,
                                restaurant.country,
                            ]
                                .filter(Boolean)
                                .join(" · ") || "No details yet"}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1">
                        {confirmingDelete ? (
                            <>
                                <span className="text-muted-foreground text-xs">
                                    Delete this entry and its dishes?
                                </span>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="destructive"
                                    disabled={remove.isPending}
                                    onClick={removeRestaurant}
                                >
                                    {remove.isPending
                                        ? "Deleting…"
                                        : "Yes, delete"}
                                </Button>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => setConfirmingDelete(false)}
                                >
                                    Cancel
                                </Button>
                            </>
                        ) : (
                            <>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    onClick={() =>
                                        setEditing((value) => !value)
                                    }
                                >
                                    <PencilIcon />
                                    Edit
                                </Button>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => setConfirmingDelete(true)}
                                >
                                    <Trash2Icon />
                                    Delete
                                </Button>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {remove.error && (
                <p className="text-destructive text-sm">
                    {normalizeError(remove.error).message}
                </p>
            )}

            {editing ? (
                <Card>
                    <CardHeader>
                        <CardTitle>Edit restaurant</CardTitle>
                        <CardDescription>
                            Update the details or move it between tried and want
                            to try.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <RestaurantForm
                            initial={{
                                name: restaurant.name,
                                formatted_address:
                                    restaurant.formatted_address ?? "",
                                city: restaurant.city ?? "",
                                country: restaurant.country ?? "",
                                cuisine: restaurant.cuisine ?? "",
                                website_url: restaurant.website_url ?? "",
                                status: restaurant.status,
                                notes: restaurant.notes ?? "",
                            }}
                            isPending={update.isPending}
                            error={
                                update.error
                                    ? normalizeError(update.error).message
                                    : null
                            }
                            submitLabel="Save changes"
                            onCancel={() => setEditing(false)}
                            onSubmit={(values) => {
                                update.mutate(
                                    { id: restaurant.id, payload: values },
                                    {
                                        onSuccess: () => setEditing(false),
                                    },
                                );
                            }}
                        />
                    </CardContent>
                </Card>
            ) : (
                <Card>
                    <CardContent className="flex flex-col gap-3">
                        {restaurant.formatted_address && (
                            <p className="flex items-start gap-2 text-sm">
                                <MapPinIcon className="text-muted-foreground mt-0.5 size-3.5 shrink-0" />
                                {restaurant.formatted_address}
                            </p>
                        )}

                        {restaurant.website_url && (
                            <p className="flex items-start gap-2 text-sm">
                                <GlobeIcon className="text-muted-foreground mt-0.5 size-3.5 shrink-0" />
                                <a
                                    href={restaurant.website_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-primary break-all underline-offset-4 hover:underline"
                                >
                                    {restaurant.website_url}
                                </a>
                            </p>
                        )}

                        {restaurant.google_place_id && (
                            <a
                                href={`https://www.google.com/maps/place/?q=place_id:${restaurant.google_place_id}`}
                                target="_blank"
                                rel="noreferrer"
                                className="text-muted-foreground hover:text-foreground flex w-fit items-center gap-1 text-xs"
                            >
                                <MapPinIcon className="size-3" />
                                Open in Google Maps
                            </a>
                        )}

                        {restaurant.notes && (
                            <>
                                <Separator />
                                <div className="flex flex-col gap-1">
                                    <span className="text-muted-foreground text-xs font-medium">
                                        Your notes
                                    </span>
                                    <p className="text-sm whitespace-pre-wrap">
                                        {restaurant.notes}
                                    </p>
                                </div>
                            </>
                        )}
                    </CardContent>
                </Card>
            )}

            <Card>
                <CardHeader>
                    <CardTitle>Dishes tried</CardTitle>
                    <CardDescription>
                        {restaurant.dishes?.length ?? 0}{" "}
                        {(restaurant.dishes?.length ?? 0) === 1
                            ? "dish"
                            : "dishes"}{" "}
                        logged
                    </CardDescription>
                    <CardAction>
                        <Button
                            type="button"
                            size="sm"
                            variant={addingDish ? "ghost" : "outline"}
                            onClick={() => {
                                setAddingDish((value) => !value);
                                setEditingDishId(null);
                            }}
                        >
                            {addingDish ? (
                                "Close"
                            ) : (
                                <>
                                    <PlusIcon />
                                    Add dish
                                </>
                            )}
                        </Button>
                    </CardAction>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                    {addingDish && (
                        <div className="border-border rounded-lg border p-3">
                            <DishForm
                                restaurantId={restaurant.id}
                                onSaved={() => setAddingDish(false)}
                                onCancel={() => setAddingDish(false)}
                            />
                        </div>
                    )}

                    {tags.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1">
                            <button
                                type="button"
                                onClick={() => setTagFilter(null)}
                                className={cn(
                                    "rounded-full px-2 py-1 text-xs transition-colors",
                                    activeTag === null
                                        ? "bg-primary text-primary-foreground"
                                        : "bg-muted text-muted-foreground hover:text-foreground",
                                )}
                            >
                                All
                            </button>
                            {tags.map((tag) => (
                                <button
                                    key={tag}
                                    type="button"
                                    onClick={() =>
                                        setTagFilter((current) =>
                                            current === tag ? null : tag,
                                        )
                                    }
                                    className={cn(
                                        "rounded-full px-2 py-1 text-xs transition-colors",
                                        activeTag === tag
                                            ? "bg-primary text-primary-foreground"
                                            : "bg-muted text-muted-foreground hover:text-foreground",
                                    )}
                                >
                                    {tag}
                                </button>
                            ))}
                        </div>
                    )}

                    {dishes.length === 0 ? (
                        <div className="flex flex-col items-center gap-2 py-8 text-center">
                            <UtensilsIcon className="text-muted-foreground size-5" />
                            <p className="text-muted-foreground max-w-sm text-sm">
                                {activeTag
                                    ? "No dishes match this tag."
                                    : "No dishes yet. Add what you ordered and how it was."}
                            </p>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-2">
                            {dishes.map((dish) =>
                                editingDishId === dish.id ? (
                                    <div
                                        key={dish.id}
                                        className="border-border rounded-lg border p-3"
                                    >
                                        <DishForm
                                            restaurantId={restaurant.id}
                                            dish={dish}
                                            onSaved={() =>
                                                setEditingDishId(null)
                                            }
                                            onCancel={() =>
                                                setEditingDishId(null)
                                            }
                                        />
                                    </div>
                                ) : (
                                    <DishRow
                                        key={dish.id}
                                        dish={dish}
                                        confirming={
                                            confirmingDishId === dish.id
                                        }
                                        pending={
                                            removeDish.isPending &&
                                            removeDish.variables === dish.id
                                        }
                                        onEdit={() => {
                                            setEditingDishId(dish.id);
                                            setAddingDish(false);
                                        }}
                                        onConfirmDelete={() =>
                                            setConfirmingDishId(dish.id)
                                        }
                                        onCancelDelete={() =>
                                            setConfirmingDishId(null)
                                        }
                                        onDelete={() =>
                                            removeDish.mutate(dish.id, {
                                                onSuccess: () =>
                                                    setConfirmingDishId(null),
                                            })
                                        }
                                    />
                                ),
                            )}
                        </div>
                    )}

                    {removeDish.error && (
                        <p className="text-destructive text-sm">
                            {normalizeError(removeDish.error).message}
                        </p>
                    )}
                </CardContent>
            </Card>
        </>
    );
}

function DishRow({
    dish,
    confirming,
    pending,
    onEdit,
    onConfirmDelete,
    onCancelDelete,
    onDelete,
}: {
    dish: Dish;
    confirming: boolean;
    pending: boolean;
    onEdit: () => void;
    onConfirmDelete: () => void;
    onCancelDelete: () => void;
    onDelete: () => void;
}) {
    return (
        <div className="border-border flex flex-col gap-2 rounded-lg border p-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex min-w-0 flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium">{dish.name}</span>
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
                </div>

                <div className="flex items-center gap-1">
                    {confirming ? (
                        <>
                            <span className="text-muted-foreground text-xs">
                                Delete this dish?
                            </span>
                            <Button
                                type="button"
                                size="xs"
                                variant="destructive"
                                disabled={pending}
                                onClick={onDelete}
                            >
                                {pending ? "Deleting…" : "Delete"}
                            </Button>
                            <Button
                                type="button"
                                size="xs"
                                variant="ghost"
                                onClick={onCancelDelete}
                            >
                                Cancel
                            </Button>
                        </>
                    ) : (
                        <>
                            <Button
                                type="button"
                                size="icon-sm"
                                variant="ghost"
                                aria-label={`Edit ${dish.name}`}
                                onClick={onEdit}
                            >
                                <PencilIcon />
                            </Button>
                            <Button
                                type="button"
                                size="icon-sm"
                                variant="ghost"
                                aria-label={`Delete ${dish.name}`}
                                onClick={onConfirmDelete}
                            >
                                <Trash2Icon />
                            </Button>
                        </>
                    )}
                </div>
            </div>

            {dish.notes && (
                <p className="text-muted-foreground text-sm whitespace-pre-wrap">
                    {dish.notes}
                </p>
            )}
        </div>
    );
}

function DetailSkeleton() {
    return (
        <div className="flex flex-col gap-4">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-6 w-56" />
            <Skeleton className="h-24 w-full max-w-2xl" />
            <Skeleton className="h-48 w-full" />
        </div>
    );
}
