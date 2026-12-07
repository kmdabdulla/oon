import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "@tanstack/react-router";

import { Button, buttonVariants } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthLayout } from "@/layouts/AuthLayout";
import { normalizeError } from "@/lib/errors/apiError";

import { useUnlock } from "../hooks/useAccess";
import { unlockSchema } from "../schemas/accessSchemas";

export function UnlockPage() {
    const [username, setUsername] = useState("");
    const [submitted, setSubmitted] = useState(false);
    const unlock = useUnlock();

    const validation = unlockSchema.safeParse({ username });
    const error = unlock.error ? normalizeError(unlock.error) : null;
    const usernameError =
        submitted && !validation.success
            ? validation.error.issues[0]?.message
            : undefined;

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!validation.success) {
            setSubmitted(true);

            return;
        }

        unlock.mutate(validation.data.username);
    };

    return (
        <AuthLayout>
            <Card className="w-full max-w-sm">
                <CardHeader className="text-center">
                    <CardTitle className="text-xl">Welcome back</CardTitle>
                    <CardDescription>
                        Enter your private username to unlock this journal.
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="username">Private username</Label>
                            <Input
                                id="username"
                                value={username}
                                onChange={(event) => {
                                    if (!unlock.isPending) {
                                        unlock.reset();
                                    }
                                    setUsername(event.target.value);
                                }}
                                autoComplete="username"
                                autoCapitalize="none"
                                spellCheck={false}
                                placeholder="mango-tiger-lantern-42"
                                aria-invalid={
                                    usernameError ? true : undefined
                                }
                                required
                            />
                            {usernameError && (
                                <p className="text-destructive text-xs">
                                    {usernameError}
                                </p>
                            )}
                            <p className="text-muted-foreground text-xs">
                                This is the private username you set when saving
                                access. It never appears on your public page.
                            </p>
                        </div>

                        {error && (
                            <div className="border-destructive/40 bg-destructive/5 text-destructive rounded-md border p-3 text-sm">
                                {error.message}
                                {error.status === 429 && (
                                    <span className="mt-1 block">
                                        <Link
                                            to="/recover"
                                            className="underline underline-offset-4"
                                        >
                                            Recover access with your email
                                        </Link>
                                    </span>
                                )}
                            </div>
                        )}

                        <Button
                            type="submit"
                            className="w-full"
                            disabled={unlock.isPending}
                        >
                            {unlock.isPending
                                ? "Unlocking…"
                                : "Unlock journal"}
                        </Button>
                    </form>

                    <Link
                        to="/recover"
                        className={buttonVariants({
                            variant: "outline",
                            className: "w-full",
                        })}
                    >
                        Forgot username? Recover by email
                    </Link>

                    <p className="text-muted-foreground text-center text-xs">
                        New here?{" "}
                        <Link
                            to="/welcome"
                            className="text-foreground underline underline-offset-4"
                        >
                            Start a new journal
                        </Link>
                    </p>
                </CardContent>
            </Card>
        </AuthLayout>
    );
}
