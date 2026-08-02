import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";

import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Field,
    FieldError,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field";
import { PasswordInput } from "@/features/auth/components/PasswordInput";
import { PASSWORD_MIN } from "@/features/auth/schemas/passwordPolicy";
import { useChangePassword } from "@/features/profile/hooks/useProfile";
import {
    changePasswordSchema,
    type ChangePasswordFormValues,
} from "@/features/profile/schemas/profileSchemas";
import { normalizeError } from "@/lib/errors/apiError";
import { Separator } from "@/components/ui/separator";

function fieldError(
    validation: ReturnType<typeof changePasswordSchema.safeParse>,
    field: keyof ChangePasswordFormValues,
    touched: Partial<Record<keyof ChangePasswordFormValues, boolean>>,
    submitted: boolean,
): string | undefined {
    if (!touched[field] && !submitted) {
        return undefined;
    }

    if (validation.success) {
        return undefined;
    }

    return validation.error.issues.find((issue) => issue.path[0] === field)
        ?.message;
}

const initialValues: ChangePasswordFormValues = {
    currentPassword: "",
    password: "",
    confirmPassword: "",
};

export function ChangePasswordForm() {
    const changePassword = useChangePassword();

    const [values, setValues] =
        useState<ChangePasswordFormValues>(initialValues);
    const [touched, setTouched] = useState<
        Partial<Record<keyof ChangePasswordFormValues, boolean>>
    >({});
    const [submitted, setSubmitted] = useState(false);

    const validation = changePasswordSchema.safeParse(values);
    const isFormValid = validation.success;
    const isPending = changePassword.isPending;
    const errorMessage = changePassword.error
        ? normalizeError(changePassword.error).message
        : null;
    const successMessage = changePassword.isSuccess
        ? "Password updated."
        : null;

    const handleChange =
        (field: keyof ChangePasswordFormValues) =>
        (event: ChangeEvent<HTMLInputElement>) => {
            if (!isPending) {
                changePassword.reset();
            }
            setValues((prev) => ({ ...prev, [field]: event.target.value }));
        };

    const handleBlur = (field: keyof ChangePasswordFormValues) => () => {
        setTouched((prev) => ({ ...prev, [field]: true }));
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!isFormValid) {
            setSubmitted(true);

            return;
        }

        changePassword.mutate(values, {
            onSuccess: () => {
                setValues(initialValues);
                setTouched({});
                setSubmitted(false);
            },
        });
    };

    const currentPasswordError = fieldError(
        validation,
        "currentPassword",
        touched,
        submitted,
    );
    const passwordError = fieldError(
        validation,
        "password",
        touched,
        submitted,
    );
    const confirmPasswordError = fieldError(
        validation,
        "confirmPassword",
        touched,
        submitted,
    );

    return (
        <Card>
            <CardHeader>
                <CardTitle>Change password</CardTitle>
                <CardDescription>
                    Use at least {PASSWORD_MIN} characters.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit}>
                    <FieldGroup>
                        {errorMessage && (
                            <p className="text-destructive text-sm">
                                {errorMessage}
                            </p>
                        )}
                        {successMessage && (
                            <p className="text-sm">{successMessage}</p>
                        )}
                        <Field
                            data-invalid={
                                currentPasswordError ? "true" : undefined
                            }
                        >
                            <FieldLabel htmlFor="current-password">
                                Current password
                            </FieldLabel>
                            <PasswordInput
                                id="current-password"
                                autoComplete="current-password"
                                value={values.currentPassword}
                                onChange={handleChange("currentPassword")}
                                onBlur={handleBlur("currentPassword")}
                                aria-invalid={
                                    currentPasswordError ? true : undefined
                                }
                                className="max-w-sm"
                                required
                            />
                            {currentPasswordError && (
                                <FieldError>{currentPasswordError}</FieldError>
                            )}
                        </Field>
                        <Field
                            data-invalid={passwordError ? "true" : undefined}
                        >
                            <FieldLabel htmlFor="new-password">
                                New password
                            </FieldLabel>
                            <PasswordInput
                                id="new-password"
                                autoComplete="new-password"
                                value={values.password}
                                onChange={handleChange("password")}
                                onBlur={handleBlur("password")}
                                aria-invalid={passwordError ? true : undefined}
                                className="max-w-sm"
                                required
                            />
                            {passwordError && (
                                <FieldError>{passwordError}</FieldError>
                            )}
                        </Field>
                        <Field
                            data-invalid={
                                confirmPasswordError ? "true" : undefined
                            }
                        >
                            <FieldLabel htmlFor="confirm-password">
                                Confirm new password
                            </FieldLabel>
                            <PasswordInput
                                id="confirm-password"
                                autoComplete="new-password"
                                value={values.confirmPassword}
                                onChange={handleChange("confirmPassword")}
                                onBlur={handleBlur("confirmPassword")}
                                aria-invalid={
                                    confirmPasswordError ? true : undefined
                                }
                                className="max-w-sm"
                                required
                            />
                            {confirmPasswordError && (
                                <FieldError>{confirmPasswordError}</FieldError>
                            )}
                        </Field>
                        <Separator />
                        <Button
                            type="submit"
                            size="sm"
                            className="w-fit"
                            disabled={!isFormValid || isPending}
                        >
                            {isPending ? "Updating…" : "Update password"}
                        </Button>
                    </FieldGroup>
                </form>
            </CardContent>
        </Card>
    );
}
