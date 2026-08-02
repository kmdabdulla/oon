import { AccountProfileForm } from "@/features/settings/components/AccountProfileForm";

export function SettingsPage() {
    return (
        <>
            <div className="flex flex-col gap-1">
                <h1 className="font-heading text-xl font-medium">Account</h1>
                <p className="text-muted-foreground text-sm">
                    Manage your account profile and branding.
                </p>
            </div>
            <AccountProfileForm />
        </>
    );
}
