import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from "@/components/ui/sidebar";
import { useLogout, useUser } from "@/features/auth/hooks/useAuth";
import { cn, initials } from "@/lib/utils";
import { setTheme, useTheme, type Theme } from "@/lib/theme";
import { useRouter } from "@tanstack/react-router";
import {
    ChevronsUpDownIcon,
    CircleUserRoundIcon,
    LogOutIcon,
    MonitorIcon,
    MoonIcon,
    SunIcon,
} from "lucide-react";

const themeOrder: Theme[] = ["light", "dark", "system"];

const themeIcons: Record<Theme, typeof SunIcon> = {
    light: SunIcon,
    dark: MoonIcon,
    system: MonitorIcon,
};

function nextTheme(theme: Theme): Theme {
    return themeOrder[(themeOrder.indexOf(theme) + 1) % themeOrder.length];
}

function CurrentThemeIcon() {
    const theme = useTheme();
    const Icon = themeIcons[theme];
    return (
        <span
            className="hover:text-foreground cursor-pointer"
            onClick={() => setTheme(nextTheme(theme))}
        >
            <Icon />
        </span>
    );
}

export function NavUser() {
    const router = useRouter();
    const user = useUser();
    const logout = useLogout();
    const theme = useTheme();
    const { isMobile } = useSidebar();

    const name = user?.name ?? "";
    const email = user?.email ?? "";

    return (
        <SidebarMenu>
            <SidebarMenuItem>
                <DropdownMenu>
                    <DropdownMenuTrigger
                        render={
                            <SidebarMenuButton
                                size="lg"
                                className="aria-expanded:bg-muted"
                            />
                        }
                    >
                        <Avatar>
                            {user?.avatar && (
                                <AvatarImage src={user.avatar} alt={name} />
                            )}
                            <AvatarFallback className="text-xs">
                                {initials(name)}
                            </AvatarFallback>
                        </Avatar>
                        <div className="grid flex-1 text-left text-sm leading-tight">
                            <span className="truncate font-medium">{name}</span>
                            <span className="truncate text-xs">{email}</span>
                        </div>
                        <ChevronsUpDownIcon className="ml-auto size-4" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        className="min-w-56 rounded-lg"
                        side={isMobile ? "bottom" : "right"}
                        align="end"
                        sideOffset={4}
                    >
                        <DropdownMenuGroup>
                            <DropdownMenuLabel className="p-0 font-normal">
                                <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                                    <Avatar>
                                        {user?.avatar && (
                                            <AvatarImage
                                                src={user.avatar}
                                                alt={name}
                                            />
                                        )}
                                        <AvatarFallback className="text-xs">
                                            {initials(name)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="grid flex-1 text-left text-sm leading-tight">
                                        <span className="truncate font-medium">
                                            {name}
                                        </span>
                                        <span className="truncate text-xs">
                                            {email}
                                        </span>
                                    </div>
                                </div>
                            </DropdownMenuLabel>
                        </DropdownMenuGroup>
                        <DropdownMenuSeparator />
                        <DropdownMenuGroup>
                            <DropdownMenuItem
                                onClick={() =>
                                    router.navigate({ to: "/profile" })
                                }
                            >
                                <CircleUserRoundIcon />
                                My Profile
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                                <CurrentThemeIcon />
                                Appearance
                                <span
                                    className="ml-auto flex items-center gap-1"
                                    onClick={(event) => event.stopPropagation()}
                                >
                                    {themeOrder.map((option) => {
                                        const Icon = themeIcons[option];
                                        return (
                                            <span
                                                key={option}
                                                className={cn(
                                                    "hover:text-foreground cursor-pointer rounded-sm p-0.5 transition-colors",
                                                    theme === option
                                                        ? "text-foreground"
                                                        : "text-muted-foreground",
                                                )}
                                                onClick={() => setTheme(option)}
                                            >
                                                <Icon />
                                            </span>
                                        );
                                    })}
                                </span>
                            </DropdownMenuItem>
                        </DropdownMenuGroup>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            disabled={logout.isPending}
                            onClick={() => logout.mutate()}
                        >
                            <LogOutIcon />
                            {logout.isPending ? "Logging out…" : "Log out"}
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </SidebarMenuItem>
        </SidebarMenu>
    );
}
