import { z } from "zod";

const envSchema = z.object({
    VITE_API_URL: z.url().default("http://localhost"),
    VITE_APP_NAME: z.string().min(1).default("SaaS Starter"),
});

const parsed = envSchema.parse(import.meta.env);

export const env = {
    apiUrl: parsed.VITE_API_URL.replace(/\/+$/, ""),
    appName: parsed.VITE_APP_NAME,
} as const;
