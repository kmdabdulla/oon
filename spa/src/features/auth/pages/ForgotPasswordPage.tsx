import { useState } from "react";
import type { ChangeEvent, ComponentProps, FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { SparklesIcon, MailCheckIcon } from "lucide-react";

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
import { useSendPasswordResetLink } from "@/features/auth/hooks/usePasswordReset";
import {
    forgotPasswordSchema,
    type ForgotPasswordFormValues,
} from "@/features/auth/schemas/forgotPasswordSchema";
import { normalizeError } from "@/lib/errors/apiError";
import { cn } from "@/lib/utils";

export function ForgotPasswordPage({
    className,
    ...props
}: ComponentProps<"div">) {
    const [values, setValues] = useState<ForgotPasswordFormValues>({
        email: "",
    });
    const [touched, setTouched] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [sentTo, setSentTo] = useState<string | null>(null);
    const sendLinkMutation = useSendPasswordResetLink();

    const validation = forgotPasswordSchema.safeParse(values);
    const isFormValid = validation.success;
    const isPending = sendLinkMutation.isPending;
    const errorMessage = sendLinkMutation.error
        ? normalizeError(sendLinkMutation.error).message
        : null;

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        if (!isPending) {
            sendLinkMutation.reset();
        }
        setValues({ email: event.target.value });
    };

    const handleBlur = () => {
        setTouched(true);
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!isFormValid) {
            setSubmitted(true);

            return;
        }

        sendLinkMutation.mutate(values.email, {
            onSuccess: () => setSentTo(values.email),
        });
    };

    const emailError =
        (!touched && !submitted) || validation.success
            ? undefined
            : validation.error.issues.find((issue) => issue.path[0] === "email")
                  ?.message;

    return (
        <div className={cn("flex flex-col gap-6", className)} {...props}>
            {sentTo === null ? (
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
                                Reset your password
                            </h1>
                            <FieldDescription>
                                Enter your email and we&apos;ll send you a link
                                to reset your password.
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
                                onChange={handleChange}
                                onBlur={handleBlur}
                                aria-invalid={emailError ? true : undefined}
                                required
                            />
                            {emailError && (
                                <FieldError>{emailError}</FieldError>
                            )}
                        </Field>
                        <Field>
                            <Button
                                type="submit"
                                disabled={!isFormValid || isPending}
                            >
                                {isPending
                                    ? "Sending link…"
                                    : "Send reset link"}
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
                </form>
            ) : (
                <FieldGroup>
                    <div className="flex flex-col items-center gap-2 text-center">
                        <div className="flex size-8 items-center justify-center rounded-md">
                            <MailCheckIcon className="size-6" />
                        </div>
                        <h1 className="text-2xl font-bold">Check your inbox</h1>
                        <FieldDescription>
                            If an account exists for{" "}
                            <span className="font-medium">{sentTo}</span>,
                            we&apos;ve sent a password reset link. It expires in
                            1 hour — check your spam folder if you don&apos;t
                            see it.
                        </FieldDescription>
                    </div>
                    {errorMessage && (
                        <p className="text-destructive text-center text-sm">
                            {errorMessage}
                        </p>
                    )}
                    <Field>
                        <Button
                            type="button"
                            variant="outline"
                            disabled={isPending}
                            onClick={() => sendLinkMutation.mutate(sentTo)}
                        >
                            {isPending ? "Sending link…" : "Resend link"}
                        </Button>
                    </Field>
                    <Field>
                        <FieldDescription>
                            No email? You may not have an account yet.{" "}
                            <Link
                                to="/signup"
                                className="underline-offset-4 hover:underline"
                            >
                                Create an account
                            </Link>
                        </FieldDescription>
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
            )}
        </div>
    );
}
