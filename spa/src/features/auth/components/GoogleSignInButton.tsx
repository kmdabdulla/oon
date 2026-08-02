import { buttonVariants } from "@/components/ui/button";
import { googleSignInUrl } from "@/features/auth/api/auth";
import { GoogleIcon } from "@/features/auth/components/GoogleIcon";
import { cn } from "@/lib/utils";

export function GoogleSignInButton() {
    return (
        <a
            href={googleSignInUrl}
            className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "w-full",
            )}
        >
            <span data-icon="inline-start">
                <GoogleIcon />
            </span>
            Continue with Google
        </a>
    );
}
