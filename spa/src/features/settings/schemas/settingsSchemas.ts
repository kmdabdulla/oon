import { z } from "zod";

export const LOGO_MAX_SIZE = 2 * 1024 * 1024;

const ACCEPTED_LOGO_TYPES = ["image/jpeg", "image/png", "image/webp"];

export const accountProfileSchema = z.object({
    name: z
        .string()
        .min(1, "Account name is required")
        .max(255, "Account name must be 255 characters or less"),
    logo: z
        .instanceof(File)
        .refine(
            (file) => ACCEPTED_LOGO_TYPES.includes(file.type),
            "Logo must be a JPEG, PNG, or WebP image",
        )
        .refine(
            (file) => file.size <= LOGO_MAX_SIZE,
            "Logo must be 2MB or less",
        )
        .optional(),
});

export type AccountProfileFormValues = z.infer<typeof accountProfileSchema>;
