import { useState } from "react";

const ERROR_MESSAGES: Record<string, string> = {
    denied: "Google sign-in was cancelled. Please try again.",
    no_email: "Google did not return an email address for this account.",
};

export function useGoogleAuthError(): string | null {
    const [error] = useState(() => {
        const params = new URLSearchParams(window.location.search);
        const code = params.get("error");

        if (!code || !ERROR_MESSAGES[code]) {
            return null;
        }

        params.delete("error");
        const query = params.toString();
        const next = query
            ? `${window.location.pathname}?${query}`
            : window.location.pathname;
        window.history.replaceState({}, "", next);

        return ERROR_MESSAGES[code];
    });

    return error;
}
