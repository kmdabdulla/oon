export type SessionStatus = "idle" | "loading" | "authenticated" | "guest";

export interface Account {
    id: string;
    account_id: string;
    name: string;
    logo: string | null;
    status: "active" | "suspended";
}

export interface SocialAccount {
    id: string;
    provider: string;
    email: string | null;
    avatar: string | null;
}

export interface User {
    id: string;
    name: string;
    email: string;
    email_verified_at: string | null;
    has_password: boolean;
    avatar: string | null;
    social_accounts: SocialAccount[];
    account: Account | null;
}
