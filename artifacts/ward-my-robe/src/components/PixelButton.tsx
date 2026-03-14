import { ButtonHTMLAttributes, forwardRef } from "react";
import { motion, HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

type PixelButtonVariant = "primary" | "secondary" | "accent" | "success" | "destructive";

export interface PixelButtonProps extends Omit<HTMLMotionProps<"button">, "variant"> {
  variant?: PixelButtonVariant;
  className?: string;
  disabled?: boolean;
}

const variantStyles: Record<PixelButtonVariant, string> = {
  primary: "bg-primary text-primary-foreground pixel-border-primary hover:neon-box-primary",
  secondary: "bg-secondary text-secondary-foreground pixel-border-secondary hover:neon-box-secondary",
  accent: "bg-accent text-accent-foreground pixel-border-accent hover:shadow-[0_0_15px_hsl(var(--accent))]",
  success: "bg-success text-success-foreground pixel-border-success hover:shadow-[0_0_15px_hsl(var(--success))]",
  destructive: "bg-destructive text-destructive-foreground pixel-border-destructive hover:shadow-[0_0_15px_hsl(var(--destructive))]"
};

export const PixelButton = forwardRef<HTMLButtonElement, PixelButtonProps>(
  ({ className, variant = "primary", disabled, children, ...props }, ref) => {
    return (
      <motion.button
        ref={ref}
        whileHover={disabled ? {} : { scale: 1.05 }}
        whileTap={disabled ? {} : { scale: 0.95 }}
        disabled={disabled}
        className={cn(
          "relative px-6 py-3 m-1 font-pixel font-bold tracking-widest text-lg uppercase transition-all duration-200",
          variantStyles[variant],
          disabled && "opacity-50 cursor-not-allowed grayscale",
          className
        )}
        {...props}
      >
        {children}
      </motion.button>
    );
  }
);

PixelButton.displayName = "PixelButton";
