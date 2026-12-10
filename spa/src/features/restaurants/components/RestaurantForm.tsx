import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";

import type { RestaurantStatus } from "../types";

export interface RestaurantFormValues {
    name: string;
    formatted_address: string;
    city: string;
    country: string;
    cuisine: string;
    website_url: string;
    status: RestaurantStatus;
    notes: string;
}

interface RestaurantFormProps {
    initial?: Partial<RestaurantFormValues>;
    onSubmit: (values: RestaurantFormValues) => void;
    isPending: boolean;
    error?: string | null;
    submitLabel: string;
    onCancel?: () => void;
}

const emptyValues: RestaurantFormValues = {
    name: "",
    formatted_address: "",
    city: "",
    country: "",
    cuisine: "",
    website_url: "",
    status: "visited",
    notes: "",
};

export function RestaurantForm({
    initial,
    onSubmit,
    isPending,
    error,
    submitLabel,
    onCancel,
}: RestaurantFormProps) {
    const [values, setValues] = useState<RestaurantFormValues>({
        ...emptyValues,
        ...initial,
    });

    const set =
        (field: keyof RestaurantFormValues) =>
        (
            event: ChangeEvent<
                HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
            >,
        ) => {
            setValues((current) => ({
                ...current,
                [field]: event.target.value,
            }));
        };

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        onSubmit(values);
    };

    return (
        <form onSubmit={submit} className="flex flex-col gap-4">
            <div className="grid max-w-2xl gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-2 sm:col-span-2">
                    <Label htmlFor="restaurant-name">Restaurant name</Label>
                    <Input
                        id="restaurant-name"
                        value={values.name}
                        onChange={set("name")}
                        required
                    />
                </div>

                <div className="flex flex-col gap-2 sm:col-span-2">
                    <Label htmlFor="restaurant-address">Address</Label>
                    <Input
                        id="restaurant-address"
                        value={values.formatted_address}
                        onChange={set("formatted_address")}
                        placeholder="Street, city, country"
                    />
                </div>

                <div className="flex flex-col gap-2">
                    <Label htmlFor="restaurant-city">City</Label>
                    <Input
                        id="restaurant-city"
                        value={values.city}
                        onChange={set("city")}
                    />
                </div>

                <div className="flex flex-col gap-2">
                    <Label htmlFor="restaurant-country">Country</Label>
                    <Input
                        id="restaurant-country"
                        value={values.country}
                        onChange={set("country")}
                    />
                </div>

                <div className="flex flex-col gap-2">
                    <Label htmlFor="restaurant-cuisine">Cuisine</Label>
                    <Input
                        id="restaurant-cuisine"
                        value={values.cuisine}
                        onChange={set("cuisine")}
                        placeholder="Italian, Japanese…"
                    />
                </div>

                <div className="flex flex-col gap-2">
                    <Label htmlFor="restaurant-status">Status</Label>
                    <select
                        id="restaurant-status"
                        value={values.status}
                        onChange={set("status")}
                        className="border-input bg-input/20 focus-visible:border-ring focus-visible:ring-ring/30 h-8 rounded-md border px-2.5 text-sm outline-none focus-visible:ring-2"
                    >
                        <option value="visited">Tried</option>
                        <option value="wishlist">Want to try</option>
                    </select>
                </div>

                <div className="flex flex-col gap-2 sm:col-span-2">
                    <Label htmlFor="restaurant-website">Website</Label>
                    <Input
                        id="restaurant-website"
                        type="url"
                        value={values.website_url}
                        onChange={set("website_url")}
                        placeholder="https://…"
                    />
                </div>

                <div className="flex flex-col gap-2 sm:col-span-2">
                    <Label htmlFor="restaurant-notes">Notes</Label>
                    <Textarea
                        id="restaurant-notes"
                        value={values.notes}
                        onChange={set("notes")}
                        placeholder="What should you remember about this place?"
                    />
                </div>
            </div>

            {error && <p className="text-destructive text-sm">{error}</p>}

            <Separator />

            <div className="flex flex-wrap items-center gap-2">
                <Button
                    type="submit"
                    size="sm"
                    className="w-fit"
                    disabled={isPending}
                >
                    {isPending ? "Saving…" : submitLabel}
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
