import { Link, useNavigate, useSearch } from "@tanstack/react-router";

import { Button, buttonVariants } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { AuthLayout } from "@/layouts/AuthLayout";
import { normalizeError } from "@/lib/errors/apiError";

import { useVerifyRecovery } from "../hooks/useAccess";
import { useAccessStatus } from "../store";

export function RecoverVerifyPage() {
    const { token } = useSearch({ from: "/recover/verify" });
    const navigate = useNavigate();
    const status = useAccessStatus();
    const verify = useVerifyRecovery();
    const verifyError = verify.error
        ? normalizeError(verify.error).message
        : null;

    const handleVerify = () => {
        verify.mutate(token, {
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
                        device. You&apos;ll be taken straight to your journal.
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
