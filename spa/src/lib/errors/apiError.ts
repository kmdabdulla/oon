import axios from "axios";

export class ApiError extends Error {
    public status: number | null;

    public retryAfterSeconds: number | null;

    constructor(
        status: number | null,
        message: string,
        retryAfterSeconds: number | null = null,
    ) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.retryAfterSeconds = retryAfterSeconds;
    }
}

function parseRetryAfter(header: unknown): number | null {
    if (typeof header !== "string") {
        return null;
    }

    const seconds = Number.parseInt(header, 10);

    return Number.isNaN(seconds) || seconds <= 0 ? null : seconds;
}

export function formatRetryAfter(seconds: number): string {
    if (seconds < 60) {
        return seconds === 1 ? "1 second" : `${seconds} seconds`;
    }

    const minutes = Math.floor(seconds / 60);
    const remainder = seconds % 60;
    const minuteLabel = minutes === 1 ? "1 minute" : `${minutes} minutes`;

    if (remainder === 0) {
        return minuteLabel;
    }

    const secondLabel = remainder === 1 ? "1 second" : `${remainder} seconds`;

    return `${minuteLabel} ${secondLabel}`;
}

export function normalizeError(error: unknown): ApiError {
    if (error instanceof ApiError) {
        return error;
    }

    if (axios.isAxiosError(error)) {
        const status = error.response?.status ?? null;
        const data = error.response?.data as { message?: string } | undefined;
        const retryAfterSeconds = parseRetryAfter(
            error.response?.headers["retry-after"],
        );

        if (status === 429 && retryAfterSeconds !== null) {
            return new ApiError(
                status,
                `Too many attempts. Try again in ${formatRetryAfter(retryAfterSeconds)}.`,
                retryAfterSeconds,
            );
        }

        return new ApiError(status, data?.message ?? error.message);
    }

    if (error instanceof Error) {
        return new ApiError(null, error.message);
    }

    return new ApiError(null, "Something went wrong");
}
