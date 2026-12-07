import { Link } from "@tanstack/react-router";

import { buttonVariants } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

import { useUser } from "@/features/access/store";

export function DashboardPage() {
    const user = useUser();

    return (
        <>
            <div className="flex flex-col gap-1">
                <h1 className="font-heading text-xl font-medium">
                    Your journal
                </h1>
                <p className="text-muted-foreground text-sm">
                    {user?.name ?? "My food journal"}
                </p>
            </div>

            {!user?.has_username && (
                <Card className="max-w-2xl">
                    <CardHeader>
                        <CardTitle>Keep this journal safe</CardTitle>
                        <CardDescription>
                            This journal currently lives only in this browser.
                            Add a private username and recovery email to open it
                            on another device.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Link
                            to="/settings"
                            className={buttonVariants({
                                variant: "outline",
                                className: "w-fit",
                            })}
                        >
                            Save access
                        </Link>
                    </CardContent>
                </Card>
            )}

            {user?.has_username && (
                <Card className="max-w-2xl">
                    <CardHeader>
                        <CardTitle>Private access is on</CardTitle>
                        <CardDescription>
                            Use your private username to open this journal on
                            another device. Email is only used for recovery.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Link
                            to="/settings"
                            className={buttonVariants({
                                variant: "outline",
                                className: "w-fit",
                            })}
                        >
                            Manage access
                        </Link>
                    </CardContent>
                </Card>
            )}

            <div className="border-border flex min-h-60 flex-col items-center justify-center gap-2 rounded-xl border border-dashed p-8 text-center">
                <h2 className="text-lg font-semibold">
                    Lists and restaurants are next
                </h2>
                <p className="text-muted-foreground max-w-sm text-sm">
                    The access layer is ready. The food journal data will be
                    added in the next phase.
                </p>
            </div>
        </>
    );
}
