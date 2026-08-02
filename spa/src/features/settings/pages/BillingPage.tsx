export function BillingPage() {
    return (
        <>
            <div className="flex flex-col gap-1">
                <h1 className="font-heading text-xl font-medium">Billing</h1>
                <p className="text-muted-foreground text-sm">
                    Manage your subscription and invoices.
                </p>
            </div>
            <div className="border-border flex min-h-60 flex-col items-center justify-center gap-2 rounded-xl border border-dashed p-8 text-center">
                <h2 className="text-lg font-semibold">
                    Billing is coming soon
                </h2>
                <p className="text-muted-foreground text-sm">
                    Subscriptions and invoices will appear here.
                </p>
            </div>
        </>
    );
}
