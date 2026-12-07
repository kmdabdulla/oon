import { normalizeError } from "@/lib/errors/apiError";

import { SaveAccessCard } from "../components/SaveAccessCard";
import { ShareCard } from "../components/ShareCard";
import { useSecurity } from "../hooks/useAccessQuery";

export function AccessSettingsPage() {
    const security = useSecurity();

    return (
        <>
            <div className="flex flex-col gap-1">
                <h1 className="font-heading text-xl font-medium">Access</h1>
                <p className="text-muted-foreground text-sm">
                    Keep your journal safe and control how it is shared.
                </p>
            </div>

            {security.isPending && (
                <p className="text-muted-foreground text-sm">
                    Loading access settings…
                </p>
            )}

            {security.isError && (
                <p className="text-destructive text-sm">
                    {normalizeError(security.error).message}
                </p>
            )}

            {security.data && (
                <div className="flex flex-col gap-6">
                    <SaveAccessCard security={security.data} />
                    <ShareCard security={security.data} />
                </div>
            )}
        </>
    );
}
