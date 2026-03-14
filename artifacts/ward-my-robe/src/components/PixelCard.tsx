import { HTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

interface PixelCardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "primary" | "secondary" | "accent";
  glow?: boolean;
}

const variantStyles = {
  default: "bg-card text-card-foreground pixel-border",
  primary: "bg-card text-card-foreground pixel-border-primary",
  secondary: "bg-card text-card-foreground pixel-border-secondary",
  accent: "bg-card text-card-foreground pixel-border-accent",
};

const glowStyles = {
  default: "",
  primary: "neon-box-primary",
  secondary: "neon-box-secondary",
  accent: "shadow-[0_0_20px_hsl(var(--accent))]",
};

export const PixelCard = forwardRef<HTMLDivElement, PixelCardProps>(
  ({ className, variant = "default", glow = false, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "relative p-6 m-1",
          variantStyles[variant],
          glow && glowStyles[variant],
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

PixelCard.displayName = "PixelCard";
