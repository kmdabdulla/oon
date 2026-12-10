import { useState } from "react";
import { StarIcon } from "lucide-react";

import { cn } from "@/lib/utils";

interface StarRatingProps {
    value: number | null;
    onChange?: (value: number | null) => void;
    readOnly?: boolean;
    className?: string;
}

export function StarRating({
    value,
    onChange,
    readOnly = false,
    className,
}: StarRatingProps) {
    const [hovered, setHovered] = useState<number | null>(null);
    const display = hovered ?? value ?? 0;

    if (readOnly) {
        return (
            <span
                role="img"
                aria-label={`${value ?? 0} out of 5 stars`}
                className={cn("inline-flex items-center gap-0.5", className)}
            >
                {[1, 2, 3, 4, 5].map((star) => (
                    <StarIcon
                        key={star}
                        className={cn(
                            "size-3.5",
                            star <= (value ?? 0)
                                ? "fill-yellow-500 text-yellow-500"
                                : "text-muted-foreground/40",
                        )}
                    />
                ))}
            </span>
        );
    }

    return (
        <div
            className={cn("inline-flex items-center gap-0.5", className)}
            onMouseLeave={() => setHovered(null)}
        >
            {[1, 2, 3, 4, 5].map((star) => (
                <button
                    key={star}
                    type="button"
                    aria-label={`${star} ${star === 1 ? "star" : "stars"}`}
                    title={`${star} ${star === 1 ? "star" : "stars"}`}
                    className="rounded-sm p-0.5 transition-transform hover:scale-110"
                    onMouseEnter={() => setHovered(star)}
                    onClick={() => onChange?.(value === star ? null : star)}
                >
                    <StarIcon
                        className={cn(
                            "size-5",
                            star <= display
                                ? "fill-yellow-500 text-yellow-500"
                                : "text-muted-foreground/40",
                        )}
                    />
                </button>
            ))}
            {value !== null && (
                <span className="text-muted-foreground ml-1 text-xs">
                    {value}/5
                </span>
            )}
        </div>
    );
}
