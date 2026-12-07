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

import { useRequestRecovery } from "../hooks/useAccess";
import { recoveryRequestSchema } from "../schemas/accessSchemas";

export function RecoverPage() {
    const [email, setEmail] = useState("");
    const [submitted, setSubmitted] = useState(false);
    const recovery = useRequestRecovery();
    const validation = recoveryRequestSchema.safeParse({ email });
    const error = recovery.error ? normalizeError(recovery.error).message : null;
    const emailError =
        submitted && !validation.success
            ? validation.error.issues[0]?.message
            : undefined;

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!validation.success) {
            setSubmitted(true);

            return;
        }

        recovery.mutate(validation.data.email, {
            onSuccess: () => setSubmitted(true),
        });
    };

    return (
        <AuthLayout>
            <Card className="w-full max-w-sm">
                <CardHeader className="text-center">
                    <CardTitle className="text-xl">Recover access</CardTitle>
                    <CardDescription>
                        Enter the recovery email you saved with your journal.
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                    {submitted ? (
                        <>
                            <p className="text-sm">
                                If that email has a saved journal, we sent a
                                recovery link. It expires in 30 minutes and can
                                be used once.
                            </p>
                            <Link
                                to="/unlock"
                                className={buttonVariants({
                                    variant: "outline",
                                    className: "w-full",
                                })}
                            >
                                Back to username
                            </Link>
                            <Link
                                to="/welcome"
                                className={buttonVariants({
                                    variant: "ghost",
                                    className: "w-full",
                                })}
                            >
                                Start a new journal
                            </Link>
                        </>
                    ) : (
                        <form
                            onSubmit={handleSubmit}
                            className="flex flex-col gap-4"
                        >
                            <div className="flex flex-col gap-2">
                                <Label htmlFor="email">Recovery email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={email}
                                    onChange={(event) => {
                                        if (!recovery.isPending) {
                                            recovery.reset();
                                        }
                                        setSubmitted(false);
                                        setEmail(event.target.value);
                                    }}
                                    autoComplete="email"
                                    placeholder="you@example.com"
                                    aria-invalid={
                                        emailError ? true : undefined
                                    }
                                    required
                                />
                                {emailError && (
                                    <p className="text-destructive text-xs">
                                        {emailError}
                                    </p>
                                )}
                            </div>

                            {error && recovery.isError && (
                                <p className="text-destructive text-sm">
                                    {error}
                                </p>
                            )}

                            <Button
                                type="submit"
                                className="w-full"
                                disabled={recovery.isPending}
                            >
                                {recovery.isPending
                                    ? "Sending link…"
                                    : "Email me a recovery link"}
                            </Button>

                            <Link
                                to="/unlock"
                                className={buttonVariants({
                                    variant: "outline",
                                    className: "w-full",
                                })}
                            >
                                Back to username
                            </Link>
                        </form>
                    )}
                </CardContent>
            </Card>
        </AuthLayout>
    );
}
