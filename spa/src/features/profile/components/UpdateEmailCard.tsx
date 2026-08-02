import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { BadgeCheckIcon, TriangleAlertIcon } from "lucide-react";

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
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useUser } from "@/features/auth/store";
import {
    useSendVerificationEmail,
    useUpdateProfile,
} from "@/features/profile/hooks/useProfile";
import {
    updateEmailSchema,
    type UpdateEmailFormValues,
} from "@/features/profile/schemas/profileSchemas";
import { normalizeError } from "@/lib/errors/apiError";

export function UpdateEmailCard() {
    const user = useUser();
    const updateProfile = useUpdateProfile();
    const sendVerificationEmail = useSendVerificationEmail();

    const [values, setValues] = useState<UpdateEmailFormValues>(() => ({
        email: user?.email ?? "",
    }));
    const [submitted, setSubmitted] = useState(false);
    const [verificationSent, setVerificationSent] = useState(false);

    const validation = updateEmailSchema.safeParse(values);
    const isFormValid = validation.success;
    const isUnchanged = values.email === user?.email;
    const isPending = updateProfile.isPending;
    const errorMessage = updateProfile.error
        ? normalizeError(updateProfile.error).message
        : null;
    const isVerified = user?.email_verified_at !== null;
    const emailError =
        submitted && !validation.success
            ? validation.error.issues[0]?.message
            : undefined;
    const verificationErrorMessage = sendVerificationEmail.error
        ? normalizeError(sendVerificationEmail.error).message
        : null;

    const handleSendVerification = () => {
        sendVerificationEmail.mutate(undefined, {
            onSuccess: () => setVerificationSent(true),
        });
    };

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        if (!isPending) {
            updateProfile.reset();
        }
        setValues({ email: event.target.value });
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!isFormValid) {
            setSubmitted(true);

            return;
        }

        updateProfile.mutate(
            { email: values.email },
            { onSuccess: () => setSubmitted(true) },
        );
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Email</CardTitle>
                <CardDescription>
                    Used to sign in and receive notifications.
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
                        <Field data-invalid={emailError ? "true" : undefined}>
                            <FieldLabel htmlFor="profile-email">
                                Email
                            </FieldLabel>
                            <Input
                                id="profile-email"
                                type="email"
                                autoComplete="email"
                                value={values.email}
                                onChange={handleChange}
                                aria-invalid={emailError ? true : undefined}
                                className="max-w-sm"
                                required
                            />
                            {isVerified ? (
                                <span className="text-muted-foreground flex items-center gap-1 text-xs">
                                    <BadgeCheckIcon className="size-3.5" />
                                    Verified
                                </span>
                            ) : (
                                <span className="text-muted-foreground flex items-center gap-1 text-xs">
                                    <TriangleAlertIcon className="size-3.5" />
                                    Unverified — verify this email to secure
                                    your account
                                </span>
                            )}
                            {emailError && (
                                <FieldError>{emailError}</FieldError>
                            )}
                        </Field>
                        <Separator />
                        <div className="flex flex-wrap items-center gap-2">
                            <Button
                                type="submit"
                                size="sm"
                                className="w-fit"
                                disabled={
                                    !isFormValid || isUnchanged || isPending
                                }
                            >
                                {isPending ? "Updating…" : "Update email"}
                            </Button>
                            {!isVerified && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="w-fit"
                                    disabled={sendVerificationEmail.isPending}
                                    onClick={handleSendVerification}
                                >
                                    {sendVerificationEmail.isPending
                                        ? "Sending…"
                                        : verificationSent
                                          ? "Resend verification email"
                                          : "Verify email"}
                                </Button>
                            )}
                        </div>
                        {!isVerified &&
                            verificationSent &&
                            !verificationErrorMessage && (
                                <p className="text-muted-foreground text-xs">
                                    Check your inbox for the verification link.
                                </p>
                            )}
                        {verificationErrorMessage && (
                            <p className="text-destructive text-sm">
                                {verificationErrorMessage}
                            </p>
                        )}
                    </FieldGroup>
                </form>
            </CardContent>
        </Card>
    );
}
