import { useMemo, useState } from "react";
import type { ChangeEvent, ComponentProps, FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { SparklesIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { env } from "@/config/env";
import {
    Field,
    FieldDescription,
    FieldError,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useResetPassword } from "@/features/auth/hooks/usePasswordReset";
import {
    resetPasswordSchema,
    type ResetPasswordFormValues,
} from "@/features/auth/schemas/resetPasswordSchema";
import { PASSWORD_RESET_EMAIL_KEY } from "@/lib/constants";
import { normalizeError } from "@/lib/errors/apiError";
import { cn } from "@/lib/utils";

interface ResetPasswordPageProps extends ComponentProps<"div"> {
    token?: string;
}

export function ResetPasswordPage({
    token,
    className,
    ...props
}: ResetPasswordPageProps) {
    const storedEmail = useMemo(
        () => sessionStorage.getItem(PASSWORD_RESET_EMAIL_KEY) ?? "",
        [],
    );
    const [values, setValues] = useState<ResetPasswordFormValues>({
        email: storedEmail,
        password: "",
        confirmPassword: "",
    });
    const [touched, setTouched] = useState<
        Partial<Record<keyof ResetPasswordFormValues, boolean>>
    >({});
    const [submitted, setSubmitted] = useState(false);
    const resetMutation = useResetPassword();

    const validation = resetPasswordSchema.safeParse(values);
    const isFormValid = validation.success;
    const isPending = resetMutation.isPending;
    const errorMessage = resetMutation.error
        ? normalizeError(resetMutation.error).message
        : null;
    const isInvalidLink = !token;

    const fieldError = (
        field: keyof ResetPasswordFormValues,
    ): string | undefined => {
        if (!touched[field] && !submitted) {
            return undefined;
        }

        if (validation.success) {
            return undefined;
        }

        return validation.error.issues.find((issue) => issue.path[0] === field)
            ?.message;
    };

    const handleChange =
        (field: keyof ResetPasswordFormValues) =>
        (event: ChangeEvent<HTMLInputElement>) => {
            if (!isPending) {
                resetMutation.reset();
            }
            setValues((prev) => ({ ...prev, [field]: event.target.value }));
        };

    const handleBlur = (field: keyof ResetPasswordFormValues) => () => {
        setTouched((prev) => ({ ...prev, [field]: true }));
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!isFormValid) {
            setSubmitted(true);

            return;
        }

        resetMutation.mutate({
            email: values.email,
            token: token ?? "",
            password: values.password,
            password_confirmation: values.confirmPassword,
        });
    };

    const emailError = fieldError("email");
    const passwordError = fieldError("password");
    const confirmError = fieldError("confirmPassword");

    if (isInvalidLink) {
        return (
            <div className={cn("flex flex-col gap-6", className)} {...props}>
                <FieldGroup>
                    <div className="flex flex-col items-center gap-2 text-center">
                        <a
                            href="#"
                            className="flex flex-col items-center gap-2 font-medium"
                        >
                            <div className="flex size-8 items-center justify-center rounded-md">
                                <SparklesIcon className="size-6" />
                            </div>
                            <span className="sr-only">{env.appName}</span>
                        </a>
                        <h1 className="text-2xl font-bold">
                            Invalid reset link
                        </h1>
                        <FieldDescription>
                            This password reset link is invalid or has expired.
                            Request a new one to continue.
                        </FieldDescription>
                    </div>
                    <Field>
                        <Button
                            type="button"
                            render={<Link to="/forgot-password" />}
                        >
                            Request a new link
                        </Button>
                    </Field>
                    <Field>
                        <Link
                            to="/login"
                            className="text-center text-sm underline-offset-4 hover:underline"
                        >
                            Back to login
                        </Link>
                    </Field>
                </FieldGroup>
            </div>
        );
    }

    return (
        <div className={cn("flex flex-col gap-6", className)} {...props}>
            <form onSubmit={handleSubmit}>
                <FieldGroup>
                    <div className="flex flex-col items-center gap-2 text-center">
                        <a
                            href="#"
                            className="flex flex-col items-center gap-2 font-medium"
                        >
                            <div className="flex size-8 items-center justify-center rounded-md">
                                <SparklesIcon className="size-6" />
                            </div>
                            <span className="sr-only">{env.appName}</span>
                        </a>
                        <h1 className="text-2xl font-bold">
                            Set a new password
                        </h1>
                        {storedEmail ? (
                            <FieldDescription>
                                Choose a new password for {storedEmail}.
                            </FieldDescription>
                        ) : (
                            <FieldDescription>
                                Choose a new password for your account.
                            </FieldDescription>
                        )}
                    </div>
                    {errorMessage && (
                        <p className="text-destructive text-center text-sm">
                            {errorMessage}
                        </p>
                    )}
                    {!storedEmail && (
                        <Field data-invalid={emailError ? "true" : undefined}>
                            <FieldLabel htmlFor="email">Email</FieldLabel>
                            <Input
                                id="email"
                                type="email"
                                autoComplete="email"
                                value={values.email}
                                onChange={handleChange("email")}
                                onBlur={handleBlur("email")}
                                aria-invalid={emailError ? true : undefined}
                                required
                            />
                            {emailError && (
                                <FieldError>{emailError}</FieldError>
                            )}
                        </Field>
                    )}
                    <Field data-invalid={passwordError ? "true" : undefined}>
                        <FieldLabel htmlFor="password">New Password</FieldLabel>
                        <Input
                            id="password"
                            type="password"
                            autoComplete="new-password"
                            value={values.password}
                            onChange={handleChange("password")}
                            onBlur={handleBlur("password")}
                            aria-invalid={passwordError ? true : undefined}
                            required
                        />
                        <FieldDescription>
                            At least 8 characters.
                        </FieldDescription>
                        {passwordError && (
                            <FieldError>{passwordError}</FieldError>
                        )}
                    </Field>
                    <Field data-invalid={confirmError ? "true" : undefined}>
                        <FieldLabel htmlFor="confirm-password">
                            Confirm Password
                        </FieldLabel>
                        <Input
                            id="confirm-password"
                            type="password"
                            autoComplete="new-password"
                            value={values.confirmPassword}
                            onChange={handleChange("confirmPassword")}
                            onBlur={handleBlur("confirmPassword")}
                            aria-invalid={confirmError ? true : undefined}
                            required
                        />
                        {confirmError && (
                            <FieldError>{confirmError}</FieldError>
                        )}
                    </Field>
                    <Field>
                        <Button
                            type="submit"
                            disabled={!isFormValid || isPending}
                        >
                            {isPending ? "Resetting…" : "Reset Password"}
                        </Button>
                    </Field>
                </FieldGroup>
            </form>
        </div>
    );
}
