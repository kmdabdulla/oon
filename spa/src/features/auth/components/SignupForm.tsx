import { useState } from "react";
import type { ChangeEvent, ComponentProps, FormEvent } from "react";
import { isAxiosError } from "axios";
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
    FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { GoogleSignInButton } from "@/features/auth/components/GoogleSignInButton";
import { PasswordInput } from "@/features/auth/components/PasswordInput";
import { useRegister } from "@/features/auth/hooks/useAuth";
import {
    signupSchema,
    type SignupFormValues,
} from "@/features/auth/schemas/signupSchema";
import { normalizeError } from "@/lib/errors/apiError";
import { cn } from "@/lib/utils";

interface ServerErrors {
    email?: string;
    password?: string;
}

function readServerErrors(error: unknown): ServerErrors | null {
    if (!isAxiosError<{ errors?: Record<string, string[]> }>(error)) {
        return null;
    }

    const errors = error.response?.data?.errors;

    if (!errors) {
        return null;
    }

    return {
        email: errors.email?.[0],
        password: errors.password?.[0],
    };
}

export function SignupForm({ className, ...props }: ComponentProps<"div">) {
    const [values, setValues] = useState<SignupFormValues>({
        email: "",
        password: "",
        confirmPassword: "",
    });
    const [touched, setTouched] = useState<
        Partial<Record<keyof SignupFormValues, boolean>>
    >({});
    const [submitted, setSubmitted] = useState(false);
    const registerMutation = useRegister();

    const validation = signupSchema.safeParse(values);
    const isFormValid = validation.success;
    const isPending = registerMutation.isPending;
    const serverErrors = readServerErrors(registerMutation.error);

    const fieldError = (field: keyof SignupFormValues): string | undefined => {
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
        (field: keyof SignupFormValues) =>
        (event: ChangeEvent<HTMLInputElement>) => {
            if (!isPending) {
                registerMutation.reset();
            }
            setValues((prev) => ({ ...prev, [field]: event.target.value }));
        };

    const handleBlur = (field: keyof SignupFormValues) => () => {
        setTouched((prev) => ({ ...prev, [field]: true }));
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!isFormValid) {
            setSubmitted(true);

            return;
        }

        registerMutation.mutate({
            email: values.email,
            password: values.password,
            password_confirmation: values.confirmPassword,
        });
    };

    const emailError = serverErrors?.email ?? fieldError("email");
    const passwordError = serverErrors?.password ?? fieldError("password");
    const confirmError = fieldError("confirmPassword");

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
                            Welcome to {env.appName}
                        </h1>
                        <FieldDescription>
                            Already have an account?{" "}
                            <Link to="/login">Sign in</Link>
                        </FieldDescription>
                    </div>
                    {serverErrors === null && registerMutation.error && (
                        <p className="text-destructive text-center text-sm">
                            {normalizeError(registerMutation.error).message}
                        </p>
                    )}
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
                        {emailError && <FieldError>{emailError}</FieldError>}
                    </Field>
                    <Field data-invalid={passwordError ? "true" : undefined}>
                        <FieldLabel htmlFor="password">Password</FieldLabel>
                        <PasswordInput
                            id="password"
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
                        <PasswordInput
                            id="confirm-password"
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
                            {isPending ? "Creating account…" : "Create Account"}
                        </Button>
                    </Field>
                    <FieldSeparator>Or</FieldSeparator>
                    <Field>
                        <GoogleSignInButton />
                    </Field>
                </FieldGroup>
            </form>
            <FieldDescription className="px-6 text-center text-xs">
                By creating an account, you agree to our <a href="#">Terms</a>{" "}
                and <a href="#">Privacy Policy</a>.
            </FieldDescription>
        </div>
    );
}
