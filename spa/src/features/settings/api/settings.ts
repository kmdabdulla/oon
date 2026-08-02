import { apiClient } from "@/config/axios";
import type { User } from "@/features/auth/types";
import type { ApiResponse } from "@/types/api";

export interface UpdateSettingsPayload {
    name?: string;
    logo?: File;
}

export async function updateSettings(
    payload: UpdateSettingsPayload,
): Promise<User> {
    const formData = new FormData();

    if (payload.name !== undefined) {
        formData.append("name", payload.name);
    }

    if (payload.logo !== undefined) {
        formData.append("logo", payload.logo);
    }

    const { data } = await apiClient.put<ApiResponse<User>>(
        "/api/settings",
        formData,
    );

    return data.data;
}
