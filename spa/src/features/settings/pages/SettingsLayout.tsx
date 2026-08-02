import { Outlet } from "@tanstack/react-router";

import { SettingsNav } from "@/features/settings/components/SettingsNav";

export function SettingsLayout() {
    return (
        <div className="flex w-full flex-col gap-6">
            <SettingsNav />
            <div className="flex max-w-2xl min-w-0 flex-1 flex-col gap-6">
                <Outlet />
            </div>
        </div>
    );
}
