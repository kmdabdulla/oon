import { z } from "zod";

import {
    PASSWORD_MAX,
    PASSWORD_MIN,
} from "@/features/auth/schemas/passwordPolicy";

export const updateNameSchema = z.object({
    name: z
        .string()
        .min(1, "Name is required")
        .max(255, "Name must be 255 characters or less"),
});

export type UpdateNameFormValues = z.infer<typeof updateNameSchema>;

export const updateEmailSchema = z.object({
    email: z
        .string()
        .email("Enter a valid email address.")
        .max(255, "Email must be 255 characters or less"),
});

export type UpdateEmailFormValues = z.infer<typeof updateEmailSchema>;

export const changePasswordSchema = z
    .object({
        currentPassword: z.string().min(1, "Enter your current password"),
        password: z
            .string()
            .min(
                PASSWORD_MIN,
                `Password must be at least ${PASSWORD_MIN} characters`,
            )
            .max(
                PASSWORD_MAX,
                `Password must be ${PASSWORD_MAX} characters or less`,
            ),
        confirmPassword: z
            .string()
            .min(
                PASSWORD_MIN,
                `Password must be at least ${PASSWORD_MIN} characters`,
            )
            .max(
                PASSWORD_MAX,
                `Password must be ${PASSWORD_MAX} characters or less`,
            ),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
    });

export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;
