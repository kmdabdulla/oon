import { useState } from "react";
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
    FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { GoogleSignInButton } from "@/features/auth/components/GoogleSignInButton";
import { PasswordInput } from "@/features/auth/components/PasswordInput";
import { useLogin } from "@/features/auth/hooks/useAuth";
import {
    loginSchema,
    type LoginFormValues,
} from "@/features/auth/schemas/loginSchema";
import { normalizeError } from "@/lib/errors/apiError";
import { cn } from "@/lib/utils";

export function LoginForm({ className, ...props }: ComponentProps<"div">) {
    const [values, setValues] = useState<LoginFormValues>({
        email: "",
        password: "",
    });
    const [touched, setTouched] = useState<
        Partial<Record<keyof LoginFormValues, boolean>>
    >({});
    const [submitted, setSubmitted] = useState(false);
    const loginMutation = useLogin();

    const validation = loginSchema.safeParse(values);
    const isFormValid = validation.success;
    const isPending = loginMutation.isPending;
    const errorMessage = loginMutation.error
        ? normalizeError(loginMutation.error).message
        : null;

    const fieldError = (field: keyof LoginFormValues): string | undefined => {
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
        (field: keyof LoginFormValues) =>
        (event: ChangeEvent<HTMLInputElement>) => {
            if (!isPending) {
                loginMutation.reset();
            }
            setValues((prev) => ({ ...prev, [field]: event.target.value }));
        };

    const handleBlur = (field: keyof LoginFormValues) => () => {
        setTouched((prev) => ({ ...prev, [field]: true }));
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!isFormValid) {
            setSubmitted(true);

            return;
        }

        loginMutation.mutate(values);
    };

    const emailError = fieldError("email");
    const passwordError = fieldError("password");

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
                            Don&apos;t have an account?{" "}
                            <Link to="/signup">Sign up</Link>
                        </FieldDescription>
                    </div>
                    {errorMessage && (
                        <p className="text-destructive text-center text-sm">
                            {errorMessage}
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
                        <div className="flex items-center">
                            <FieldLabel htmlFor="password">Password</FieldLabel>
                            <Link
                                to="/forgot-password"
                                className="ml-auto text-sm underline-offset-4 hover:underline"
                            >
                                Forgot your password?
                            </Link>
                        </div>
                        <PasswordInput
                            id="password"
                            autoComplete="current-password"
                            value={values.password}
                            onChange={handleChange("password")}
                            onBlur={handleBlur("password")}
                            aria-invalid={passwordError ? true : undefined}
                            required
                        />
                        {passwordError && (
                            <FieldError>{passwordError}</FieldError>
                        )}
                    </Field>
                    <Field>
                        <Button
                            type="submit"
                            disabled={!isFormValid || isPending}
                        >
                            {isPending ? "Logging in…" : "Login"}
                        </Button>
                    </Field>
                    <FieldSeparator>Or</FieldSeparator>
                    <Field>
                        <GoogleSignInButton />
                    </Field>
                </FieldGroup>
            </form>
            <FieldDescription className="px-6 text-center text-xs">
                By signing in, you agree to our <a href="#">Terms</a> and{" "}
                <a href="#">Privacy Policy</a>.
            </FieldDescription>
        </div>
    );
}
