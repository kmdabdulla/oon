import { useState } from "react";
import type { FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { normalizeError } from "@/lib/errors/apiError";

import { useCreateDish, useUpdateDish } from "../hooks/useRestaurantMutations";
import type { Dish, DishPayload } from "../types";
import { StarRating } from "./StarRating";

interface DishFormProps {
    restaurantId: string;
    dish?: Dish;
    onSaved?: () => void;
    onCancel?: () => void;
}

export function DishForm({
    restaurantId,
    dish,
    onSaved,
    onCancel,
}: DishFormProps) {
    const [name, setName] = useState(dish?.name ?? "");
    const [notes, setNotes] = useState(dish?.notes ?? "");
    const [tagsInput, setTagsInput] = useState(dish?.tags.join(", ") ?? "");
    const [rating, setRating] = useState<number | null>(dish?.rating ?? null);
    const [submitted, setSubmitted] = useState(false);
    const create = useCreateDish(restaurantId);
    const update = useUpdateDish(restaurantId);
    const mutation = dish ? update : create;
    const error = mutation.error
        ? normalizeError(mutation.error).message
        : null;

    const tags = tagsInput
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean)
        .slice(0, 20);

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (name.trim() === "") {
            setSubmitted(true);

            return;
        }

        const payload: DishPayload = {
            name: name.trim(),
            notes: notes.trim() || null,
            tags,
            rating,
        };

        if (dish) {
            update.mutate(
                { id: dish.id, payload },
                {
                    onSuccess: () => {
                        setSubmitted(false);
                        onSaved?.();
                    },
                },
            );

            return;
        }

        create.mutate(payload, {
            onSuccess: () => {
                setSubmitted(false);
                setName("");
                setNotes("");
                setTagsInput("");
                setRating(null);
                onSaved?.();
            },
        });
    };

    return (
        <form onSubmit={submit} className="flex flex-col gap-4">
            <div className="flex max-w-md flex-col gap-2">
                <Label htmlFor="dish-name">Dish name</Label>
                <Input
                    id="dish-name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Spicy ramen"
                    aria-invalid={submitted && !name.trim() ? true : undefined}
                    required
                />
                {submitted && !name.trim() && (
                    <p className="text-destructive text-xs">
                        Enter a dish name.
                    </p>
                )}
            </div>

            <div className="flex max-w-md flex-col gap-2">
                <Label>Your rating</Label>
                <StarRating value={rating} onChange={setRating} />
                <p className="text-muted-foreground text-xs">
                    Click the same star again to clear it.
                </p>
            </div>

            <div className="flex max-w-md flex-col gap-2">
                <Label htmlFor="dish-tags">Tags</Label>
                <Input
                    id="dish-tags"
                    value={tagsInput}
                    onChange={(event) => setTagsInput(event.target.value)}
                    placeholder="spicy, noodles, must-order"
                />
                <div className="flex flex-wrap gap-1">
                    {tags.map((tag) => (
                        <span
                            key={tag}
                            className="bg-muted rounded-full px-2 py-0.5 text-xs"
                        >
                            {tag}
                        </span>
                    ))}
                </div>
                <p className="text-muted-foreground text-xs">
                    Separate tags with commas. Up to 20 tags.
                </p>
            </div>

            <div className="flex max-w-lg flex-col gap-2">
                <Label htmlFor="dish-notes">Notes</Label>
                <Textarea
                    id="dish-notes"
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    placeholder="How was it? What would you order again?"
                />
            </div>

            {error && <p className="text-destructive text-sm">{error}</p>}

            <Separator />

            <div className="flex flex-wrap items-center gap-2">
                <Button
                    type="submit"
                    size="sm"
                    className="w-fit"
                    disabled={mutation.isPending}
                >
                    {mutation.isPending
                        ? "Saving…"
                        : dish
                          ? "Save dish"
                          : "Add dish"}
                </Button>
                {onCancel && (
                    <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        className="w-fit"
                        onClick={onCancel}
                    >
                        Cancel
                    </Button>
                )}
            </div>
        </form>
    );
}
