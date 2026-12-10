import type { PublicRestaurant } from "@/features/restaurants/types";

export interface SessionUser {
    id: string;
    name: string;
    email: string | null;
    has_username: boolean;
    share_enabled: boolean;
    share_url: string | null;
}

export type SessionStatus = "welcome" | "ready";

export interface SessionResponse {
    status: SessionStatus;
    user: SessionUser | null;
}

export type AccessStatus = "idle" | "loading" | "welcome" | "ready";

export interface SecuritySettings {
    username_hint: string | null;
    has_username: boolean;
    email: string | null;
    share_enabled: boolean;
    share_url: string | null;
}

export interface RecoveryResult {
    status: "recovered";
    user: SessionUser;
    username: string | null;
}

export interface PublicWorkspace {
    name: string;
    restaurants: PublicRestaurant[];
}

export type ShareAction = "enable" | "disable" | "rotate";
