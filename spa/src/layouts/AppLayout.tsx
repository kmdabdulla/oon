import { Outlet } from "@tanstack/react-router";

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { SessionRedirector } from "@/features/auth/components/SessionRedirector";
import { AppSidebar } from "@/layouts/sidebar/AppSidebar";

export function AppLayout() {
    return (
        <SidebarProvider>
            <SessionRedirector />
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
