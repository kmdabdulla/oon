import { useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";

import { useAuthStatus } from "@/features/auth/store";

export function SessionRedirector() {
    const status = useAuthStatus();
    const navigate = useNavigate();

    useEffect(() => {
        if (status === "guest") {
            navigate({ to: "/login", replace: true });
        }
    }, [status, navigate]);

    return null;
}
