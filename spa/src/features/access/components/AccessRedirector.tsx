import { useEffect } from "react";
import { useRouter } from "@tanstack/react-router";

import { useAccessStatus } from "../store";

export function AccessRedirector() {
    const status = useAccessStatus();
    const router = useRouter();

    useEffect(() => {
        if (status === "welcome") {
            void router.navigate({ to: "/welcome", replace: true });
        }
    }, [status, router]);

    return null;
}
