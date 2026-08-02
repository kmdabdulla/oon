import { z } from "zod";

export const forgotPasswordSchema = z.object({
    email: z
        .email("Enter a valid email address")
        .max(255, "Email must be 255 characters or less"),
});

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;
