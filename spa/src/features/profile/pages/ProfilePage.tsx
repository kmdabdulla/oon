import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { BadgeCheckIcon, TriangleAlertIcon, XIcon } from "lucide-react";

import { setAuthenticated, useUser } from "@/features/auth/store";
import type { User } from "@/features/auth/types";
import { ChangePasswordForm } from "@/features/profile/components/ChangePasswordForm";
import { DeleteAccountCard } from "@/features/profile/components/DeleteAccountCard";
import { GoogleSignInCard } from "@/features/profile/components/GoogleSignInCard";
import { UpdateEmailCard } from "@/features/profile/components/UpdateEmailCard";
import { UpdateNameCard } from "@/features/profile/components/UpdateNameCard";
import { QUERY_KEYS } from "@/lib/constants";

type Banner =
    | "verified"
    | "failed"
    | "linked"
    | "link_email_mismatch"
    | "link_already_linked"
    | "link_session_expired"
    | null;

const BANNERS: Record<
    Exclude<Banner, null>,
    { tone: "success" | "failure"; message: string }
> = {
    verified: {
        tone: "success",
        message: "Your email has been verified.",
    },
    linked: {
        tone: "success",
        message: "Google account linked. Your email is now verified.",
    },
    failed: {
        tone: "failure",
        message:
            "This verification link is invalid or expired. Request a new one below.",
    },
    link_email_mismatch: {
        tone: "failure",
        message: "The Google account's email must match your account email.",
    },
    link_already_linked: {
        tone: "failure",
        message: "This Google account is already linked to another account.",
    },
    link_session_expired: {
        tone: "failure",
        message: "Your session expired. Please try again.",
    },
};

export function ProfilePage() {
    const user = useUser();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const search = useSearch({ from: "/_app/profile" });

    const [banner, setBanner] = useState<Banner>(() => {
        if (search.verified === "1") {
            return "verified";
        }

        if (search.verification === "failed") {
            return "failed";
        }

        if (search.linked === "1") {
            return "linked";
        }

        if (search.error === "email_mismatch") {
            return "link_email_mismatch";
        }

        if (search.error === "already_linked") {
            return "link_already_linked";
        }

        if (search.error === "session_expired") {
            return "link_session_expired";
        }

        return null;
    });

    const dismissBanner = () => setBanner(null);

    useEffect(() => {
        if (!banner) {
            return;
        }

        if (banner === "verified" || banner === "linked") {
            queryClient
                .invalidateQueries({ queryKey: QUERY_KEYS.me })
                .then(() => {
                    const user = queryClient.getQueryData<User | null>(
                        QUERY_KEYS.me,
                    );

                    if (user) {
                        setAuthenticated(user);
                    }
                });
        }

        navigate({ to: "/profile", replace: true, search: {} });
    }, [banner, navigate, queryClient]);

    const bannerContent = banner ? BANNERS[banner] : null;
    const isSuccess = bannerContent?.tone === "success";

    return (
        <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
            <h1 className="font-heading text-xl font-medium">Profile</h1>
            {bannerContent && (
                <div
                    className={
                        isSuccess
                            ? "flex items-center gap-2 rounded-md border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm text-emerald-700 dark:text-emerald-400"
                            : "text-destructive border-destructive/40 bg-destructive/5 flex items-center gap-2 rounded-md border p-3 text-sm"
                    }
                >
                    {isSuccess ? (
                        <BadgeCheckIcon className="size-4 shrink-0" />
                    ) : (
                        <TriangleAlertIcon className="size-4 shrink-0" />
                    )}
                    <span>{bannerContent.message}</span>
                    <button
                        type="button"
                        aria-label="Dismiss"
                        className={
                            isSuccess
                                ? "ml-auto shrink-0 rounded-sm p-0.5 hover:text-emerald-900 dark:hover:text-emerald-200"
                                : "hover:text-destructive-foreground ml-auto shrink-0 rounded-sm p-0.5"
                        }
                        onClick={dismissBanner}
                    >
                        <XIcon className="size-4" />
                    </button>
                </div>
            )}
            <UpdateNameCard />
            <UpdateEmailCard />
            <GoogleSignInCard />
            {user?.has_password && <ChangePasswordForm />}
            <DeleteAccountCard />
        </div>
    );
}
