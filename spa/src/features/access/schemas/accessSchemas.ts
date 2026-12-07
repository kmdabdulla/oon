import { z } from "zod";

const usernamePattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/i;

export const usernameSchema = z
    .string()
    .trim()
    .min(6, "Use at least 6 characters.")
    .max(40, "Use at most 40 characters.")
    .regex(
        usernamePattern,
        "Use letters, numbers and single hyphens only.",
    );

export const recoveryEmailSchema = z
    .string()
    .trim()
    .email("Enter a valid email address.")
    .max(255, "Use at most 255 characters.");

export const saveAccessSchema = z.object({
    username: usernameSchema,
    email: recoveryEmailSchema,
});

export type SaveAccessValues = z.infer<typeof saveAccessSchema>;

export const unlockSchema = z.object({
    username: z
        .string()
        .trim()
        .min(1, "Enter your private username.")
        .max(40),
});

export type UnlockValues = z.infer<typeof unlockSchema>;

export const recoveryRequestSchema = z.object({
    email: recoveryEmailSchema,
});

export type RecoveryRequestValues = z.infer<typeof recoveryRequestSchema>;
