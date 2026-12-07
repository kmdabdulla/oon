import { Link, useParams } from "@tanstack/react-router";

import { buttonVariants } from "@/components/ui/button";
import { normalizeError } from "@/lib/errors/apiError";

import { usePublicWorkspace } from "../hooks/useAccessQuery";

export function PublicSharePage() {
    const { slug } = useParams({ from: "/s/$slug" });
    const workspace = usePublicWorkspace(slug);

    if (workspace.isPending) {
        return (
            <main className="flex min-h-dvh items-center justify-center p-6">
                <p className="text-muted-foreground text-sm">
                    Loading shared journal…
                </p>
            </main>
        );
    }

    if (workspace.isError || !workspace.data) {
        return (
            <main className="flex min-h-dvh items-center justify-center p-6">
                <div className="flex max-w-sm flex-col items-center gap-3 text-center">
                    <h1 className="font-heading text-xl font-medium">
                        This share link is not available
                    </h1>
                    <p className="text-muted-foreground text-sm">
                        {normalizeError(workspace.error).status === 404
                            ? "The link may have been disabled or rotated."
                            : "We could not load this journal."}
                    </p>
                    <Link
                        to="/welcome"
                        className={buttonVariants({
                            variant: "outline",
                            className: "w-fit",
                        })}
                    >
                        Start your own journal
                    </Link>
                </div>
            </main>
        );
    }

    return (
        <main className="flex min-h-dvh justify-center p-6">
            <div className="flex w-full max-w-2xl flex-col gap-6 pt-10">
                <div className="flex flex-col gap-1">
                    <p className="text-muted-foreground text-xs tracking-wide uppercase">
                        Shared food journal
                    </p>
                    <h1 className="font-heading text-3xl font-medium">
                        {workspace.data.name}
                    </h1>
                </div>

                <div className="border-border flex min-h-60 flex-col items-center justify-center gap-2 rounded-xl border border-dashed p-8 text-center">
                    <h2 className="text-lg font-semibold">
                        No entries yet
                    </h2>
                    <p className="text-muted-foreground max-w-sm text-sm">
                        Lists and restaurants will appear here once the data
                        layer is added.
                    </p>
                </div>

                <Link
                    to="/welcome"
                    className={buttonVariants({
                        variant: "outline",
                        className: "w-fit",
                    })}
                >
                    Start your own journal
                </Link>
            </div>
        </main>
    );
}
