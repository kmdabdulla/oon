import type { ComponentProps } from "react";
import { LayoutDashboardIcon, SettingsIcon } from "lucide-react";

import { NavMain, type NavItem } from "@/layouts/sidebar/NavMain";
import { NavUser } from "@/layouts/sidebar/NavUser";
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useUser } from "@/features/auth/hooks/useAuth";
import { initials } from "@/lib/utils";

const navMain: NavItem[] = [
    {
        title: "Dashboard",
        to: "/dashboard",
        icon: <LayoutDashboardIcon />,
    },
    {
        title: "Settings",
        to: "/settings",
        icon: <SettingsIcon />,
    },
];

export function AppSidebar({ ...props }: ComponentProps<typeof Sidebar>) {
    const user = useUser();
    const account = user?.account ?? null;
    const name = account?.name ?? user?.name ?? "";

    return (
        <Sidebar variant="inset" {...props}>
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" render={<a href="#" />}>
                            {account?.logo ? (
                                <img
                                    src={account.logo}
                                    alt={name}
                                    className="size-8 shrink-0 rounded-lg object-cover"
                                />
                            ) : (
                                <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 shrink-0 items-center justify-center rounded-lg text-xs font-medium">
                                    {initials(name)}
                                </div>
                            )}
                            <div className="grid flex-1 text-left text-sm leading-tight">
                                <span className="truncate font-medium">
                                    {name}
                                </span>
                            </div>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>
            <SidebarContent>
                <NavMain items={navMain} />
            </SidebarContent>
            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
