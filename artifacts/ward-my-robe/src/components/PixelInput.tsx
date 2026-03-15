import React from "react";
import { cn } from "@/lib/utils";

interface PixelInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const PixelInput = React.forwardRef<HTMLInputElement, PixelInputProps>(
  ({ className, label, error, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-2 w-full">
        {label && (
          <label className="font-pixel text-sm tracking-widest text-foreground/80 uppercase">
            {label}
          </label>
        )}
        <div className="relative">
          <input
            ref={ref}
            className={cn(
              "w-full bg-input text-foreground font-sans px-4 py-3 border-4 border-border",
              "focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/20",
              "transition-all placeholder:text-muted-foreground placeholder:font-pixel",
              "shadow-[inset_0_4px_0_rgba(0,0,0,0.05)]",
              error && "border-destructive focus:border-destructive focus:ring-destructive/20",
              className
            )}
            {...props}
          />
        </div>
        {error && <span className="font-pixel text-xs text-destructive">{error}</span>}
      </div>
    );
  }
);
PixelInput.displayName = "PixelInput";
