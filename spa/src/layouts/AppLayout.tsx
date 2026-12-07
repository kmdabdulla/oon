import { Outlet } from "@tanstack/react-router";

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AccessRedirector } from "@/features/access/components/AccessRedirector";
import { AppSidebar } from "@/layouts/sidebar/AppSidebar";

export function AppLayout() {
    return (
        <SidebarProvider>
            <AccessRedirector />
            <AppSidebar />
            <SidebarInset>
                <header className="flex h-16 shrink-0 items-center border-b px-4" />
                <div className="flex flex-1 flex-col gap-4 p-4 pt-4">
                    <Outlet />
                </div>
            </SidebarInset>
        </SidebarProvider>
    );
}
