import { useState } from "react";
import type { FormEvent } from "react";
import { CheckIcon, CopyIcon, EyeIcon, EyeOffIcon } from "lucide-react";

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
import { Separator } from "@/components/ui/separator";
import { normalizeError } from "@/lib/errors/apiError";

import { useRevealUsername, useSaveSecurity } from "../hooks/useAccess";
import { useUsernameSuggestion } from "../hooks/useAccessQuery";
import { saveAccessSchema } from "../schemas/accessSchemas";
import type { SecuritySettings } from "../types";

export function SaveAccessCard({
    security,
}: {
    security: SecuritySettings;
}) {
    const [revealed, setRevealed] = useState<string | null>(null);
    const [changing, setChanging] = useState(false);
    const [copied, setCopied] = useState(false);
    const reveal = useRevealUsername();

    if (!security.has_username) {
        return <SaveAccessForm security={security} />;
    }

    if (changing) {
        return (
            <SaveAccessForm
                security={security}
                initialUsername={revealed ?? ""}
                onDone={() => {
                    setChanging(false);
                    setRevealed(null);
                }}
            />
        );
    }

    const copyUsername = async () => {
        let value = revealed;

        if (!value) {
            value = await reveal.mutateAsync(undefined);
            setRevealed(value);
        }

        try {
            await navigator.clipboard.writeText(value);
            setCopied(true);
        } catch {
            setCopied(false);
        }
    };

    const changeUsername = () => {
        if (revealed) {
            setChanging(true);

            return;
        }

        reveal.mutate(undefined, {
            onSuccess: (value) => {
                setRevealed(value);
                setChanging(true);
            },
        });
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Private username</CardTitle>
                <CardDescription>
                    Use this username to open your journal on another device.
                    Keep it private — anyone with it can edit your journal.
                </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
                <div className="flex max-w-sm flex-col gap-2">
                    <Label>Your private username</Label>
                    <div className="flex flex-wrap items-center gap-2">
                        <code className="bg-muted min-w-0 flex-1 rounded-md px-2.5 py-1.5 text-sm break-all">
                            {revealed ?? security.username_hint ?? "Not set"}
                        </code>
                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="w-fit"
                            disabled={reveal.isPending}
                            onClick={() => {
                                if (revealed) {
                                    setRevealed(null);

                                    return;
                                }

                                reveal.mutate(undefined, {
                                    onSuccess: setRevealed,
                                });
                            }}
                        >
                            {revealed ? <EyeOffIcon /> : <EyeIcon />}
                            {revealed ? "Hide" : "Reveal"}
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="w-fit"
                            disabled={reveal.isPending}
                            onClick={() => void copyUsername()}
                        >
                            {copied ? <CheckIcon /> : <CopyIcon />}
                            {copied ? "Copied" : "Copy"}
                        </Button>
                    </div>
                </div>

                <p className="text-muted-foreground text-xs">
                    Recovery email:{" "}
                    <span className="text-foreground">
                        {security.email ?? "Not set"}
                    </span>
                </p>

                {reveal.error && (
                    <p className="text-destructive text-sm">
                        {normalizeError(reveal.error).message}
                    </p>
                )}

                <Separator />

                <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="w-fit"
                    disabled={reveal.isPending}
                    onClick={changeUsername}
                >
                    Change private username
                </Button>
            </CardContent>
        </Card>
    );
}

function SaveAccessForm({
    security,
    initialUsername,
    onDone,
}: {
    security: SecuritySettings;
    initialUsername?: string;
    onDone?: () => void;
}) {
    const suggestion = useUsernameSuggestion(!security.has_username);
    const [username, setUsername] = useState(initialUsername ?? "");
    const [email, setEmail] = useState(security.email ?? "");
    const [submitted, setSubmitted] = useState(false);
    const save = useSaveSecurity();

    const effectiveUsername =
        username || (!security.has_username ? (suggestion.data ?? "") : "");
    const validation = saveAccessSchema.safeParse({
        username: effectiveUsername,
        email,
    });
    const usernameError =
        submitted && !validation.success
            ? validation.error.issues.find((issue) => issue.path[0] === "username")
                  ?.message
            : undefined;
    const emailError =
        submitted && !validation.success
            ? validation.error.issues.find((issue) => issue.path[0] === "email")
                  ?.message
            : undefined;
    const error = save.error ? normalizeError(save.error).message : null;

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!validation.success) {
            setSubmitted(true);

            return;
        }

        save.mutate(validation.data, {
            onSuccess: () => {
                setSubmitted(false);
                onDone?.();
            },
        });
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>
                    {security.has_username
                        ? "Change private username"
                        : "Keep this journal safe"}
                </CardTitle>
                <CardDescription>
                    {security.has_username
                        ? "Choose a new private username. The old one will stop working."
                        : "Add a private username and recovery email to open this journal on another device."}
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form
                    onSubmit={handleSubmit}
                    className="flex flex-col gap-4"
                >
                    <div className="flex max-w-sm flex-col gap-2">
                        <Label htmlFor="private-username">
                            {security.has_username
                                ? "New private username"
                                : "Private username"}
                        </Label>
                        <Input
                            id="private-username"
                            value={effectiveUsername}
                            onChange={(event) =>
                                setUsername(event.target.value)
                            }
                            autoCapitalize="none"
                            spellCheck={false}
                            placeholder="mango-tiger-lantern-42"
                            aria-invalid={usernameError ? true : undefined}
                            required
                        />
                        {usernameError ? (
                            <p className="text-destructive text-xs">
                                {usernameError}
                            </p>
                        ) : (
                            <p className="text-muted-foreground text-xs">
                                {security.has_username
                                    ? "At least 6 characters. Letters, numbers and hyphens."
                                    : "A suggestion is filled in. Keep it private; anyone with it can edit your journal."}
                            </p>
                        )}
                    </div>

                    <div className="flex max-w-sm flex-col gap-2">
                        <Label htmlFor="recovery-email">
                            Recovery email
                        </Label>
                        <Input
                            id="recovery-email"
                            type="email"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            autoComplete="email"
                            placeholder="you@example.com"
                            aria-invalid={emailError ? true : undefined}
                            required
                        />
                        {emailError ? (
                            <p className="text-destructive text-xs">
                                {emailError}
                            </p>
                        ) : (
                            <p className="text-muted-foreground text-xs">
                                Used only if you forget your username.
                            </p>
                        )}
                    </div>

                    {error && (
                        <p className="text-destructive text-sm">{error}</p>
                    )}

                    <Separator />

                    <div className="flex items-center gap-2">
                        <Button
                            type="submit"
                            size="sm"
                            className="w-fit"
                            disabled={save.isPending}
                        >
                            {save.isPending
                                ? "Saving…"
                                : security.has_username
                                  ? "Save changes"
                                  : "Save access"}
                        </Button>
                        {onDone && (
                            <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                className="w-fit"
                                onClick={onDone}
                            >
                                Cancel
                            </Button>
                        )}
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}
