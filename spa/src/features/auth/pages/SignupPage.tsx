import { SignupForm } from "@/features/auth/components/SignupForm";
import { useGoogleAuthError } from "@/features/auth/hooks/useGoogleAuthError";

export function SignupPage() {
    const error = useGoogleAuthError();

    return (
        <div className="flex w-full flex-col gap-4">
            {error && (
                <p className="text-destructive text-center text-sm">{error}</p>
            )}
            <SignupForm className="mx-auto w-full max-w-sm" />
        </div>
    );
}
