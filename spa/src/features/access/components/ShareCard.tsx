import { useState } from "react";
import {
    BanIcon,
    CheckIcon,
    CopyIcon,
    LinkIcon,
    RefreshCwIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { normalizeError } from "@/lib/errors/apiError";

import { useShare } from "../hooks/useAccess";
import type { SecuritySettings } from "../types";

export function ShareCard({ security }: { security: SecuritySettings }) {
    const share = useShare();
    const [copied, setCopied] = useState(false);
    const error = share.error ? normalizeError(share.error).message : null;

    const copyLink = async () => {
        if (!security.share_url) {
            return;
        }

        try {
            await navigator.clipboard.writeText(security.share_url);
            setCopied(true);
        } catch {
            setCopied(false);
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Share your journal</CardTitle>
                <CardDescription>
                    Create a read-only public link. It never includes your
                    private username or recovery email.
                </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
                {security.share_url ? (
                    <>
                        <div className="flex max-w-sm flex-col gap-2">
                            <Label htmlFor="share-url">Public share link</Label>
                            <Input
                                id="share-url"
                                readOnly
                                value={security.share_url}
                                onFocus={(event) => event.target.select()}
                            />
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                className="w-fit"
                                onClick={() => void copyLink()}
                            >
                                {copied ? <CheckIcon /> : <CopyIcon />}
                                {copied ? "Copied" : "Copy link"}
                            </Button>
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                className="w-fit"
                                disabled={share.isPending}
                                onClick={() => share.mutate("rotate")}
                            >
                                <RefreshCwIcon />
                                Rotate
                            </Button>
                            <Button
                                type="button"
                                size="sm"
                                variant="destructive"
                                className="w-fit"
                                disabled={share.isPending}
                                onClick={() => share.mutate("disable")}
                            >
                                <BanIcon />
                                Disable
                            </Button>
                        </div>

                        <p className="text-muted-foreground text-xs">
                            Anyone with this link can view your journal. You
                            can disable or rotate it at any time.
                        </p>
                    </>
                ) : (
                    <>
                        <p className="text-muted-foreground text-sm">
                            Sharing is off. Create a link when you&apos;re ready
                            to show your journal to someone.
                        </p>
                        <Button
                            type="button"
                            size="sm"
                            className="w-fit"
                            disabled={share.isPending}
                            onClick={() => share.mutate("enable")}
                        >
                            <LinkIcon />
                            {share.isPending
                                ? "Creating…"
                                : "Create share link"}
                        </Button>
                    </>
                )}

                {error && <p className="text-destructive text-sm">{error}</p>}
            </CardContent>
        </Card>
    );
}
