import { apiClient } from "@/config/axios";
import type { ApiResponse } from "@/types/api";

import type { User } from "../types";

export async function fetchCsrfCookie(): Promise<void> {
    await apiClient.get("/sanctum/csrf-cookie");
}

export async function fetchMe(): Promise<User> {
    const { data } = await apiClient.get<ApiResponse<User>>("/api/user");

    return data.data;
}

export async function logout(): Promise<void> {
    await apiClient.post("/logout");
}

export interface RegisterPayload {
    email: string;
    password: string;
    password_confirmation: string;
}

export async function register(payload: RegisterPayload): Promise<User> {
    const { data } = await apiClient.post<ApiResponse<User>>(
        "/register",
        payload,
    );

    return data.data;
}

export interface LoginPayload {
    email: string;
    password: string;
}

export async function login(payload: LoginPayload): Promise<User> {
    const { data } = await apiClient.post<ApiResponse<User>>("/login", payload);

    return data.data;
}

export async function sendPasswordResetLink(email: string): Promise<void> {
    await apiClient.post("/forgot-password", { email });
}

export interface ResetPasswordPayload {
    email: string;
    token: string;
    password: string;
    password_confirmation: string;
}

export async function resetPassword(
    payload: ResetPasswordPayload,
): Promise<User> {
    const { data } = await apiClient.post<ApiResponse<User>>(
        "/reset-password",
        payload,
    );

    return data.data;
}

export const googleSignInUrl = `${apiClient.defaults.baseURL}/auth/google/redirect`;

export const googleLinkUrl = `${apiClient.defaults.baseURL}/auth/google/link`;
