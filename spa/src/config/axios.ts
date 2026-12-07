import axios, { type InternalAxiosRequestConfig } from "axios";

import { env } from "@/config/env";
import { setWelcome } from "@/features/access/store";

type RetriedConfig = InternalAxiosRequestConfig & { _csrfRetried?: boolean };

export const apiClient = axios.create({
    baseURL: env.apiUrl,
    withCredentials: true,
    withXSRFToken: true,
    xsrfCookieName: "XSRF-TOKEN",
    xsrfHeaderName: "X-XSRF-TOKEN",
});

apiClient.interceptors.response.use(
    (response) => response,
    async (error) => {
        const config = error.config as RetriedConfig | undefined;
        const { response } = error;

        if (response?.status === 401) {
            setWelcome();
        }

        if (response?.status === 419 && config && !config._csrfRetried) {
            config._csrfRetried = true;
            await apiClient.get("/sanctum/csrf-cookie");
            return apiClient(config);
        }

        return Promise.reject(error);
    },
);
