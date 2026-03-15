import React from "react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export interface PixelButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "accent" | "destructive" | "success" | "outline";
  size?: "sm" | "md" | "lg";
}

export function PixelButton({ 
  children, 
  variant = "primary", 
  size = "md",
  className,
  disabled,
  ...props 
}: PixelButtonProps) {
  
  const baseStyles = "relative inline-flex items-center justify-center font-pixel font-bold uppercase transition-all duration-150 active:translate-y-[4px] active:translate-x-[4px] active:shadow-none outline-none";
  
  const variants = {
    primary: "bg-primary text-primary-foreground border-4 border-border hard-shadow",
    secondary: "bg-secondary text-secondary-foreground border-4 border-border hard-shadow",
    accent: "bg-accent text-accent-foreground border-4 border-border hard-shadow",
    destructive: "bg-destructive text-destructive-foreground border-4 border-border hard-shadow",
    success: "bg-success text-success-foreground border-4 border-border hard-shadow",
    outline: "bg-card text-card-foreground border-4 border-border hard-shadow",
  };

  const sizes = {
    sm: "px-3 py-1 text-sm",
    md: "px-6 py-2 text-lg",
    lg: "px-8 py-4 text-xl",
  };

  return (
    <motion.button
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      disabled={disabled}
      className={cn(
        baseStyles,
        variants[variant],
        sizes[size],
        disabled && "opacity-50 cursor-not-allowed translate-y-0 translate-x-0 active:translate-y-0 active:translate-x-0 shadow-none hover:shadow-none hover:translate-y-0",
        className
      )}
      {...props}
    >
      <div className="absolute inset-0 border-t-4 border-l-4 border-white/30 pointer-events-none" />
      <div className="absolute inset-0 border-b-4 border-r-4 border-black/20 pointer-events-none" />
      <span className="relative z-10 tracking-wider flex items-center gap-2">{children}</span>
    </motion.button>
  );
}
