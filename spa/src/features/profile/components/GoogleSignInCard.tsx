import { useState } from "react";
import { Link2Icon, TriangleAlertIcon } from "lucide-react";

import { googleLinkUrl } from "@/features/auth/api/auth";
import { Button, buttonVariants } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { GoogleIcon } from "@/features/auth/components/GoogleIcon";
import { useUser } from "@/features/auth/store";
import type { SocialAccount } from "@/features/auth/types";
import { useUnlinkSocialAccount } from "@/features/profile/hooks/useProfile";
import { normalizeError } from "@/lib/errors/apiError";
import { cn } from "@/lib/utils";

function ProviderIcon({ provider }: { provider: string }) {
    if (provider === "google") {
        return <GoogleIcon className="size-4" />;
    }

    return <Link2Icon className="size-4" />;
}

function AccountRow({ account }: { account: SocialAccount }) {
    const user = useUser();
    const unlink = useUnlinkSocialAccount();

    const [confirming, setConfirming] = useState(false);
    const isPending = unlink.isPending;
    const errorMessage = unlink.error
        ? normalizeError(unlink.error).message
        : null;
    const isOnlyLoginMethod =
        user?.has_password === false &&
        (user?.social_accounts.length ?? 0) <= 1;

    return (
        <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
                <ProviderIcon provider={account.provider} />
                <div className="grid">
                    <span className="font-medium">Google</span>
                    <span className="text-muted-foreground text-xs">
                        {account.email ?? "Connected"}
                    </span>
                </div>
            </div>
            {confirming ? (
                <div className="flex items-center gap-2">
                    {errorMessage && (
                        <span className="text-destructive text-xs">
                            {errorMessage}
                        </span>
                    )}
                    <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={isPending}
                        onClick={() => setConfirming(false)}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        disabled={isPending}
                        onClick={() => unlink.mutate(account.id)}
                    >
                        {isPending ? "Unlinking…" : "Confirm"}
                    </Button>
                </div>
            ) : (
                <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={isOnlyLoginMethod}
                    onClick={() => setConfirming(true)}
                >
                    Unlink
                </Button>
            )}
        </div>
    );
}

export function GoogleSignInCard() {
    const user = useUser();
    const accounts = user?.social_accounts ?? [];
    const isOnlyLoginMethod =
        user?.has_password === false && accounts.length <= 1;
    const hasMatchingGoogle = accounts.some((a) => a.email === user?.email);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Google sign-in</CardTitle>
                <CardDescription>
                    Your Google account used to sign in to this app.
                </CardDescription>
            </CardHeader>
            <CardContent>
                {isOnlyLoginMethod && (
                    <div className="text-muted-foreground mb-2 flex items-start gap-2 text-xs">
                        <TriangleAlertIcon className="mt-0.5 size-3.5 shrink-0" />
                        <span>
                            Add a password before removing your Google sign-in.
                        </span>
                    </div>
                )}
                <div className="flex flex-col gap-3">
                    {accounts.map((account, index) => (
                        <div key={account.id}>
                            {index > 0 && <Separator className="mb-3" />}
                            <AccountRow account={account} />
                        </div>
                    ))}
                    {accounts.length > 0 && !hasMatchingGoogle && <Separator />}
                    {!hasMatchingGoogle && (
                        <a
                            href={googleLinkUrl}
                            className={cn(
                                buttonVariants({
                                    variant: "outline",
                                    size: "sm",
                                }),
                                "w-fit",
                            )}
                        >
                            <span data-icon="inline-start">
                                <GoogleIcon className="size-4" />
                            </span>
                            Link Google account
                        </a>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
