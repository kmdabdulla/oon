import { LoginForm } from "@/features/auth/components/LoginForm";
import { useGoogleAuthError } from "@/features/auth/hooks/useGoogleAuthError";

export function LoginPage() {
    const error = useGoogleAuthError();

    return (
        <div className="flex w-full flex-col gap-4">
            {error && (
                <p className="text-destructive text-center text-sm">{error}</p>
            )}
            <LoginForm className="mx-auto w-full max-w-sm" />
        </div>
    );
}
