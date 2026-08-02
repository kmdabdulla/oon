import { Link, useLocation } from "@tanstack/react-router";

import { cn } from "@/lib/utils";

interface SettingsNavItem {
    title: string;
    to: "/settings" | "/settings/billing";
}

const navItems: SettingsNavItem[] = [
    { title: "Account", to: "/settings" },
    { title: "Billing", to: "/settings/billing" },
];

export function SettingsNav() {
    const location = useLocation();

    return (
        <nav className="flex shrink-0 gap-1">
            {navItems.map((item) => (
                <Link
                    key={item.title}
                    to={item.to}
                    className={cn(
                        "text-muted-foreground hover:bg-muted hover:text-foreground flex items-center rounded-md px-3 py-2 text-sm whitespace-nowrap transition-colors",
                        location.pathname === item.to &&
                            "bg-muted text-foreground hover:text-foreground font-medium",
                    )}
                >
                    {item.title}
                </Link>
            ))}
        </nav>
    );
}
