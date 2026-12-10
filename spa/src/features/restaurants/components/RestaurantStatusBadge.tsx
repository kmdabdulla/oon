import { cn } from "@/lib/utils";

import type { RestaurantStatus } from "../types";

export function RestaurantStatusBadge({
    status,
    label,
    className,
}: {
    status: RestaurantStatus;
    label: string;
    className?: string;
}) {
    return (
        <span
            className={cn(
                "inline-flex w-fit items-center rounded-full px-2 py-0.5 text-[0.6875rem] font-medium",
                status === "visited"
                    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    : "bg-amber-500/10 text-amber-600 dark:text-amber-400",
                className,
            )}
        >
            {label}
        </span>
    );
}
