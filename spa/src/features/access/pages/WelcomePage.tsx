import { Link } from "@tanstack/react-router";
import { SparklesIcon } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { env } from "@/config/env";
import { AuthLayout } from "@/layouts/AuthLayout";
import { normalizeError } from "@/lib/errors/apiError";

import { useStartWorkspace } from "../hooks/useAccess";

export function WelcomePage() {
    const start = useStartWorkspace();
    const error = start.error ? normalizeError(start.error).message : null;

    return (
        <AuthLayout>
            <Card className="w-full max-w-sm">
                <CardHeader className="text-center">
                    <div className="bg-muted mx-auto flex size-10 items-center justify-center rounded-lg">
                        <SparklesIcon className="size-5" />
                    </div>
                    <CardTitle className="text-xl">
                        Start your food journal
                    </CardTitle>
                    <CardDescription>
                        {env.appName} remembers the places and dishes you want
                        to keep.
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-3">
                    {error && (
                        <p className="text-destructive text-sm">{error}</p>
                    )}

                    <Button
                        type="button"
                        className="w-full"
                        disabled={start.isPending}
                        onClick={() => start.mutate()}
                    >
                        {start.isPending
                            ? "Starting your journal…"
                            : "Start a new journal"}
                    </Button>

                    <Link
                        to="/unlock"
                        className={buttonVariants({
                            variant: "outline",
                            className: "w-full",
                        })}
                    >
                        I already have a journal
                    </Link>

                    <p className="text-muted-foreground text-center text-xs">
                        No email or PIN needed to start. You can add a private
                        username and recovery email later.
                    </p>

                    <p className="text-muted-foreground text-center text-xs">
                        Forgot your username?{" "}
                        <Link
                            to="/recover"
                            className="text-foreground underline underline-offset-4"
                        >
                            Recover by email
                        </Link>
                    </p>
                </CardContent>
            </Card>
        </AuthLayout>
    );
}
