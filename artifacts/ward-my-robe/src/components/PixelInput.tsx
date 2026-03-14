import { InputHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

export interface PixelInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const PixelInput = forwardRef<HTMLInputElement, PixelInputProps>(
  ({ className, label, error, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-2 w-full">
        {label && (
          <label className="text-secondary font-pixel font-bold tracking-wider text-sm uppercase">
            {label}
          </label>
        )}
        <input
          ref={ref}
          className={cn(
            "w-full bg-input text-foreground px-4 py-3 m-1 font-sans text-base outline-none",
            error ? "pixel-border-destructive" : "pixel-border focus:pixel-border-accent focus:shadow-[0_0_10px_hsl(var(--accent))]",
            "transition-shadow duration-200 placeholder:text-muted-foreground/50",
            className
          )}
          {...props}
        />
        {error && <span className="text-destructive font-pixel text-sm">{error}</span>}
      </div>
    );
  }
);

PixelInput.displayName = "PixelInput";
