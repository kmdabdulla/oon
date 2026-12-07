import { useState } from "react";
import type { FormEvent } from "react";
import {
    Link,
    useNavigate,
    useSearch,
} from "@tanstack/react-router";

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

import { useSaveSecurity, useVerifyRecovery } from "../hooks/useAccess";
import { useAccessStatus } from "../store";
import { saveAccessSchema } from "../schemas/accessSchemas";

export function RecoverVerifyPage() {
    const navigate = useNavigate();
    const { token } = useSearch({ from: "/recover/verify" });
    const status = useAccessStatus();
    const verify = useVerifyRecovery();
    const save = useSaveSecurity();
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [submitted, setSubmitted] = useState(false);

    const verifyError = verify.error
        ? normalizeError(verify.error).message
        : null;
    const saveError = save.error ? normalizeError(save.error).message : null;
    const currentUsername = username || verify.data?.username || "";
    const currentEmail = email || verify.data?.user.email || "";

    const handleVerify = () => {
        verify.mutate(token, {
            onSuccess: (result) => {
                setUsername(result.username ?? "");
                setEmail(result.user.email ?? "");
            },
        });
    };

    const handleSave = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const validation = saveAccessSchema.safeParse({
            username: currentUsername,
            email: currentEmail,
        });

        if (!validation.success) {
            setSubmitted(true);

            return;
        }

        save.mutate(validation.data, {
            onSuccess: () => {
                void navigate({ to: "/" });
            },
        });
    };

    if (!token) {
        return (
            <AuthLayout>
                <Card className="w-full max-w-sm">
                    <CardHeader className="text-center">
                        <CardTitle className="text-xl">
                            Invalid recovery link
                        </CardTitle>
                        <CardDescription>
                            This link is missing its recovery token.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Link
                            to="/recover"
                            className={buttonVariants({
                                variant: "outline",
                                className: "w-full",
                            })}
                        >
                            Request a new link
                        </Link>
                    </CardContent>
                </Card>
            </AuthLayout>
        );
    }

    if (verify.data) {
        return (
            <AuthLayout>
                <Card className="w-full max-w-sm">
                    <CardHeader className="text-center">
                        <CardTitle className="text-xl">
                            Access recovered
                        </CardTitle>
                        <CardDescription>
                            This device is now trusted. Keep your private
                            username or choose a new one.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-4">
                        <form
                            onSubmit={handleSave}
                            className="flex flex-col gap-4"
                        >
                            <div className="flex flex-col gap-2">
                                <Label htmlFor="recovered-username">
                                    Private username
                                </Label>
                                <Input
                                    id="recovered-username"
                                    value={currentUsername}
                                    onChange={(event) =>
                                        setUsername(event.target.value)
                                    }
                                    autoCapitalize="none"
                                    spellCheck={false}
                                    required
                                />
                                <p className="text-muted-foreground text-xs">
                                    Keep this private. Anyone with it can edit
                                    your journal.
                                </p>
                            </div>

                            <div className="flex flex-col gap-2">
                                <Label htmlFor="recovered-email">
                                    Recovery email
                                </Label>
                                <Input
                                    id="recovered-email"
                                    type="email"
                                    value={currentEmail}
                                    onChange={(event) =>
                                        setEmail(event.target.value)
                                    }
                                    autoComplete="email"
                                    required
                                />
                            </div>

                            {(submitted || save.isError) && saveError && (
                                <p className="text-destructive text-sm">
                                    {saveError}
                                </p>
                            )}

                            <Button
                                type="submit"
                                className="w-full"
                                disabled={save.isPending}
                            >
                                {save.isPending
                                    ? "Saving…"
                                    : "Save and continue"}
                            </Button>
                        </form>

                        <p className="text-muted-foreground text-xs">
                            Keeping the same username? Just save it again.
                        </p>
                    </CardContent>
                </Card>
            </AuthLayout>
        );
    }

    if (status === "ready") {
        return (
            <AuthLayout>
                <Card className="w-full max-w-sm">
                    <CardHeader className="text-center">
                        <CardTitle className="text-xl">
                            You&apos;re already signed in
                        </CardTitle>
                        <CardDescription>
                            This journal is already unlocked on this device.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Link
                            to="/"
                            className={buttonVariants({
                                variant: "outline",
                                className: "w-full",
                            })}
                        >
                            Open my journal
                        </Link>
                    </CardContent>
                </Card>
            </AuthLayout>
        );
    }

    return (
        <AuthLayout>
            <Card className="w-full max-w-sm">
                <CardHeader className="text-center">
                    <CardTitle className="text-xl">Recover access</CardTitle>
                    <CardDescription>
                        Confirm that you want to use this recovery link on this
                        device.
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                    {verifyError && (
                        <div className="border-destructive/40 bg-destructive/5 text-destructive rounded-md border p-3 text-sm">
                            {verifyError}
                        </div>
                    )}

                    <Button
                        type="button"
                        className="w-full"
                        disabled={verify.isPending}
                        onClick={handleVerify}
                    >
                        {verify.isPending
                            ? "Recovering…"
                            : "Recover access on this device"}
                    </Button>

                    <Link
                        to="/recover"
                        className={buttonVariants({
                            variant: "outline",
                            className: "w-full",
                        })}
                    >
                        Request a new link
                    </Link>
                </CardContent>
            </Card>
        </AuthLayout>
    );
}
