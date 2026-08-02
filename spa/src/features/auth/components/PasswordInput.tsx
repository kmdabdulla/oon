import { useState } from "react";
import type { ComponentProps } from "react";
import { EyeIcon, EyeOffIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export function PasswordInput({
    className,
    ...props
}: ComponentProps<typeof Input>) {
    const [visible, setVisible] = useState(false);

    return (
        <div className={cn("relative", className)}>
            <Input
                type={visible ? "text" : "password"}
                className="pr-7"
                {...props}
            />
            <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="text-muted-foreground hover:text-foreground absolute top-1/2 right-0.5 -translate-y-1/2"
                aria-label={visible ? "Hide password" : "Show password"}
                onClick={() => setVisible((prev) => !prev)}
            >
                {visible ? (
                    <EyeOffIcon className="size-3.5" />
                ) : (
                    <EyeIcon className="size-3.5" />
                )}
            </Button>
        </div>
    );
}
