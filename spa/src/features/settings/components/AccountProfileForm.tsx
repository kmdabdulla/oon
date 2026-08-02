import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { ImageIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Field,
    FieldError,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useUser } from "@/features/auth/store";
import type { UpdateSettingsPayload } from "@/features/settings/api/settings";
import { useUpdateSettings } from "@/features/settings/hooks/useSettings";
import {
    accountProfileSchema,
    type AccountProfileFormValues,
} from "@/features/settings/schemas/settingsSchemas";
import { normalizeError } from "@/lib/errors/apiError";

export function AccountProfileForm() {
    const user = useUser();
    const updateSettings = useUpdateSettings();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const account = user?.account ?? null;

    const [values, setValues] = useState<AccountProfileFormValues>(() => ({
        name: account?.name ?? "",
    }));
    const [logoFile, setLogoFile] = useState<File | null>(null);
    const [logoPreview, setLogoPreview] = useState<string | null>(null);
    const [submitted, setSubmitted] = useState(false);

    useEffect(() => {
        return () => {
            if (logoPreview) {
                URL.revokeObjectURL(logoPreview);
            }
        };
    }, [logoPreview]);

    const validation = accountProfileSchema.safeParse({
        name: values.name,
        logo: logoFile ?? undefined,
    });
    const isFormValid = validation.success;
    const isUnchanged = values.name === account?.name && logoFile === null;
    const isPending = updateSettings.isPending;
    const errorMessage = updateSettings.error
        ? normalizeError(updateSettings.error).message
        : null;
    const nameError =
        submitted && !validation.success
            ? validation.error.issues.find((issue) => issue.path[0] === "name")
                  ?.message
            : undefined;
    const logoError =
        submitted && !validation.success
            ? validation.error.issues.find((issue) => issue.path[0] === "logo")
                  ?.message
            : undefined;

    const previewUrl = logoPreview ?? account?.logo ?? null;

    const handleNameChange = (event: ChangeEvent<HTMLInputElement>) => {
        if (!isPending) {
            updateSettings.reset();
        }
        setValues({ name: event.target.value });
    };

    const handleLogoChange = (event: ChangeEvent<HTMLInputElement>) => {
        if (!isPending) {
            updateSettings.reset();
        }

        const file = event.target.files?.[0] ?? null;

        setLogoFile(file);
        setLogoPreview(file ? URL.createObjectURL(file) : null);
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!isFormValid) {
            setSubmitted(true);

            return;
        }

        const payload: UpdateSettingsPayload = {};

        if (values.name !== account?.name) {
            payload.name = values.name;
        }

        if (logoFile) {
            payload.logo = logoFile;
        }

        updateSettings.mutate(payload, {
            onSuccess: () => {
                setSubmitted(true);
                setLogoFile(null);
                setLogoPreview(null);
            },
        });
    };

    return (
        <form onSubmit={handleSubmit}>
            <FieldGroup>
                {errorMessage && (
                    <p className="text-destructive text-sm">{errorMessage}</p>
                )}
                <Field data-invalid={nameError ? "true" : undefined}>
                    <FieldLabel htmlFor="account-name">Name</FieldLabel>
                    <Input
                        id="account-name"
                        autoComplete="organization"
                        value={values.name}
                        onChange={handleNameChange}
                        aria-invalid={nameError ? true : undefined}
                        className="max-w-sm"
                        required
                    />
                    {nameError && <FieldError>{nameError}</FieldError>}
                </Field>
                <Field data-invalid={logoError ? "true" : undefined}>
                    <FieldLabel htmlFor="account-logo">Logo</FieldLabel>
                    <div className="flex items-center gap-4">
                        {previewUrl ? (
                            <img
                                src={previewUrl}
                                alt="Account logo"
                                className="border-border size-16 shrink-0 rounded-md border object-cover"
                            />
                        ) : (
                            <div className="border-border text-muted-foreground flex size-16 shrink-0 items-center justify-center rounded-md border border-dashed">
                                <ImageIcon className="size-6" />
                            </div>
                        )}
                        <div className="flex flex-col items-start gap-1">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="w-fit"
                                onClick={() => fileInputRef.current?.click()}
                            >
                                Upload image
                            </Button>
                            <p className="text-muted-foreground text-xs">
                                PNG, JPEG or WebP. Max 2MB.
                            </p>
                        </div>
                        <Input
                            ref={fileInputRef}
                            id="account-logo"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleLogoChange}
                            aria-invalid={logoError ? true : undefined}
                            className="hidden"
                        />
                    </div>
                    {logoError && <FieldError>{logoError}</FieldError>}
                </Field>
                <Separator />
                <div className="flex justify-start">
                    <Button
                        type="submit"
                        size="lg"
                        className="w-fit"
                        disabled={!isFormValid || isUnchanged || isPending}
                    >
                        {isPending ? "Saving…" : "Save"}
                    </Button>
                </div>
            </FieldGroup>
        </form>
    );
}
