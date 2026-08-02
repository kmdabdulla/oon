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
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useUser } from "@/features/auth/store";
import { useUpdateProfile } from "@/features/profile/hooks/useProfile";
import {
    updateNameSchema,
    type UpdateNameFormValues,
} from "@/features/profile/schemas/profileSchemas";
import { normalizeError } from "@/lib/errors/apiError";

export function UpdateNameCard() {
    const user = useUser();
    const updateProfile = useUpdateProfile();

    const [values, setValues] = useState<UpdateNameFormValues>(() => ({
        name: user?.name ?? "",
    }));
    const [submitted, setSubmitted] = useState(false);

    const validation = updateNameSchema.safeParse(values);
    const isFormValid = validation.success;
    const isUnchanged = values.name === user?.name;
    const isPending = updateProfile.isPending;
    const errorMessage = updateProfile.error
        ? normalizeError(updateProfile.error).message
        : null;
    const nameError =
        submitted && !validation.success
            ? validation.error.issues[0]?.message
            : undefined;

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        if (!isPending) {
            updateProfile.reset();
        }
        setValues({ name: event.target.value });
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!isFormValid) {
            setSubmitted(true);

            return;
        }

        updateProfile.mutate(
            { name: values.name },
            { onSuccess: () => setSubmitted(true) },
        );
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Name</CardTitle>
                <CardDescription>Your display name.</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit}>
                    <FieldGroup>
                        {errorMessage && (
                            <p className="text-destructive text-sm">
                                {errorMessage}
                            </p>
                        )}
                        <Field data-invalid={nameError ? "true" : undefined}>
                            <FieldLabel htmlFor="profile-name">Name</FieldLabel>
                            <Input
                                id="profile-name"
                                autoComplete="name"
                                value={values.name}
                                onChange={handleChange}
                                aria-invalid={nameError ? true : undefined}
                                className="max-w-sm"
                                required
                            />
                            {nameError && <FieldError>{nameError}</FieldError>}
                        </Field>
                        <Separator />
                        <Button
                            type="submit"
                            size="sm"
                            className="w-fit"
                            disabled={!isFormValid || isUnchanged || isPending}
                        >
                            {isPending ? "Updating…" : "Update name"}
                        </Button>
                    </FieldGroup>
                </form>
            </CardContent>
        </Card>
    );
}
