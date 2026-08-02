import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { CheckIcon, ClipboardIcon, TriangleAlertIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useDeleteAccount } from "@/features/profile/hooks/useProfile";
import { normalizeError } from "@/lib/errors/apiError";

const DELETE_CONFIRMATION_PHRASE = "Delete my account";

export function DeleteAccountCard() {
    const deleteAccount = useDeleteAccount();

    const [open, setOpen] = useState(false);
    const [confirmation, setConfirmation] = useState("");
    const [copied, setCopied] = useState(false);

    const isPending = deleteAccount.isPending;
    const isConfirmed = confirmation === DELETE_CONFIRMATION_PHRASE;
    const errorMessage = deleteAccount.error
        ? normalizeError(deleteAccount.error).message
        : null;

    const handleCopy = () => {
        void navigator.clipboard.writeText(DELETE_CONFIRMATION_PHRASE);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
    };

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        if (!isPending) {
            deleteAccount.reset();
        }
        setConfirmation(event.target.value);
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!isConfirmed || isPending) {
            return;
        }

        deleteAccount.mutate(undefined, {
            onSuccess: () => setOpen(false),
        });
    };

    return (
        <Card className="border-destructive/40">
            <CardHeader>
                <CardTitle className="text-destructive">
                    Delete account
                </CardTitle>
                <CardDescription>
                    Permanently delete your account and all associated data.
                    This action cannot be undone.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="border-destructive/40 bg-destructive/5 text-destructive flex items-start gap-2 rounded-md border p-3 text-sm">
                    <TriangleAlertIcon className="mt-0.5 size-4 shrink-0" />
                    <span>
                        Deleting your account will log you out and cannot be
                        undone.
                    </span>
                </div>
                <Separator className="my-3" />
                <Button
                    variant="destructive"
                    size="sm"
                    className="w-fit"
                    onClick={() => setOpen(true)}
                >
                    Delete account
                </Button>
                <Dialog
                    open={open}
                    onOpenChange={(next) => {
                        if (!isPending) {
                            setOpen(next);
                        }
                    }}
                >
                    <DialogContent
                        showCloseButton={false}
                        className="sm:max-w-md"
                    >
                        <DialogHeader>
                            <DialogTitle className="text-destructive">
                                Delete your account?
                            </DialogTitle>
                            <DialogDescription>
                                This will permanently delete your account and
                                all associated data. This action cannot be
                                undone.
                            </DialogDescription>
                        </DialogHeader>
                        {errorMessage && (
                            <p className="text-destructive text-sm">
                                {errorMessage}
                            </p>
                        )}
                        <form onSubmit={handleSubmit}>
                            <div className="flex flex-col gap-2">
                                <p className="text-muted-foreground flex flex-wrap items-center gap-1.5 text-sm">
                                    Type
                                    <code className="border-border bg-muted text-foreground inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 font-mono text-xs">
                                        <span className="select-all">
                                            {DELETE_CONFIRMATION_PHRASE}
                                        </span>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon-xs"
                                            aria-label={
                                                copied
                                                    ? "Copied"
                                                    : "Copy confirmation phrase"
                                            }
                                            className="hover:text-foreground shrink-0"
                                            onClick={handleCopy}
                                        >
                                            {copied ? (
                                                <CheckIcon className="size-2.5" />
                                            ) : (
                                                <ClipboardIcon className="size-2.5" />
                                            )}
                                        </Button>
                                    </code>
                                    to confirm
                                </p>
                                <Input
                                    id="delete-confirmation"
                                    autoComplete="off"
                                    value={confirmation}
                                    onChange={handleChange}
                                    aria-invalid={
                                        confirmation !== "" && !isConfirmed
                                            ? true
                                            : undefined
                                    }
                                    required
                                />
                                <DialogFooter>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        className="w-fit"
                                        disabled={isPending}
                                        onClick={() => setOpen(false)}
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        type="submit"
                                        variant="destructive"
                                        size="sm"
                                        className="w-fit"
                                        disabled={!isConfirmed || isPending}
                                    >
                                        {isPending
                                            ? "Deleting…"
                                            : "Delete my account"}
                                    </Button>
                                </DialogFooter>
                            </div>
                        </form>
                    </DialogContent>
                </Dialog>
            </CardContent>
        </Card>
    );
}
