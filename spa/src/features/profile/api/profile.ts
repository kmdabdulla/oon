import { apiClient } from "@/config/axios";
import type { User } from "@/features/auth/types";
import type { ApiResponse } from "@/types/api";

export interface UpdateProfilePayload {
    name?: string;
    email?: string;
}

export async function updateProfile(
    payload: UpdateProfilePayload,
): Promise<User> {
    const { data } = await apiClient.put<ApiResponse<User>>(
        "/api/profile",
        payload,
    );

    return data.data;
}

export interface ChangePasswordPayload {
    currentPassword: string;
    password: string;
    confirmPassword: string;
}

export async function changePassword(
    payload: ChangePasswordPayload,
): Promise<void> {
    await apiClient.put("/api/profile/password", {
        current_password: payload.currentPassword,
        password: payload.password,
        password_confirmation: payload.confirmPassword,
    });
}

export async function sendVerificationEmail(): Promise<void> {
    await apiClient.post("/api/email/verification-notification");
}

export async function deleteAccount(): Promise<void> {
    await apiClient.delete("/api/profile");
}

export async function unlinkSocialAccount(accountId: string): Promise<User> {
    const { data } = await apiClient.delete<ApiResponse<User>>(
        `/api/profile/social-accounts/${accountId}`,
    );

    return data.data;
}
