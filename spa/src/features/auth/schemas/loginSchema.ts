import { z } from "zod";

export const loginSchema = z.object({
    email: z
        .email("Enter a valid email address")
        .max(255, "Email must be 255 characters or less"),
    password: z.string().min(1, "Password is required"),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
