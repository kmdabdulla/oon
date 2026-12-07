import { apiClient } from "@/config/axios";
import type { ApiResponse } from "@/types/api";

import type {
    PublicWorkspace,
    RecoveryResult,
    SecuritySettings,
    SessionResponse,
    SessionUser,
    ShareAction,
} from "../types";

export async function fetchCsrfCookie(): Promise<void> {
    await apiClient.get("/sanctum/csrf-cookie");
}

export async function fetchSession(): Promise<SessionResponse> {
    const response =
        await apiClient.get<ApiResponse<SessionResponse>>("/api/session");

    return response.data.data;
}

export async function startWorkspace(): Promise<SessionResponse> {
    const response = await apiClient.post<ApiResponse<SessionResponse>>(
        "/api/workspaces",
    );

    return response.data.data;
}

export async function lockWorkspace(): Promise<void> {
    await apiClient.post("/api/lock");
}

export async function unlockWorkspace(
    username: string,
): Promise<SessionResponse> {
    const response = await apiClient.post<ApiResponse<SessionResponse>>(
        "/api/unlock",
        { username },
    );

    return response.data.data;
}

export async function fetchSecurity(): Promise<SecuritySettings> {
    const response =
        await apiClient.get<ApiResponse<SecuritySettings>>("/api/security");

    return response.data.data;
}

export async function suggestUsername(): Promise<string> {
    const response = await apiClient.get<
        ApiResponse<{ username: string }>
    >("/api/security/username-suggestion");

    return response.data.data.username;
}

export async function revealUsername(): Promise<string> {
    const response = await apiClient.get<ApiResponse<{ username: string }>>(
        "/api/security/username",
    );

    return response.data.data.username;
}

export async function saveSecurity(
    username: string,
    email: string,
): Promise<SessionUser> {
    const response = await apiClient.put<ApiResponse<SessionUser>>(
        "/api/security",
        { username, email },
    );

    return response.data.data;
}

export async function updateShare(
    action: ShareAction,
): Promise<SecuritySettings> {
    const response = await apiClient.post<ApiResponse<SecuritySettings>>(
        "/api/security/share",
        { action },
    );

    return response.data.data;
}

export async function requestRecovery(email: string): Promise<void> {
    await apiClient.post("/api/recovery", { email });
}

export async function verifyRecovery(
    token: string,
): Promise<RecoveryResult> {
    const response = await apiClient.post<ApiResponse<RecoveryResult>>(
        "/api/recovery/verify",
        { token },
    );

    return response.data.data;
}

export async function fetchPublicWorkspace(
    slug: string,
): Promise<PublicWorkspace> {
    const response = await apiClient.get<ApiResponse<PublicWorkspace>>(
        `/api/public/workspaces/${encodeURIComponent(slug)}`,
    );

    return response.data.data;
}
