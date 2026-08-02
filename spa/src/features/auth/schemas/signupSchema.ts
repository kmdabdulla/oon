import { z } from "zod";

import {
    PASSWORD_MAX,
    PASSWORD_MIN,
} from "@/features/auth/schemas/passwordPolicy";

export const signupSchema = z
    .object({
        email: z
            .email("Enter a valid email address")
            .max(255, "Email must be 255 characters or less"),
        password: passwordField(),
        confirmPassword: passwordField(),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
    });

function passwordField() {
    return z
        .string()
        .min(
            PASSWORD_MIN,
            `Password must be at least ${PASSWORD_MIN} characters`,
        )
        .max(
            PASSWORD_MAX,
            `Password must be ${PASSWORD_MAX} characters or less`,
        );
}

export type SignupFormValues = z.infer<typeof signupSchema>;
