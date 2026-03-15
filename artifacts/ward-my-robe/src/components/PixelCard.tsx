import React from "react";
import { cn } from "@/lib/utils";

interface PixelCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "primary" | "secondary" | "accent";
}

export function PixelCard({ 
  children, 
  variant = "default",
  className,
  ...props 
}: PixelCardProps) {
  
  const variants = {
    default: "bg-card border-border",
    primary: "bg-primary/10 border-primary",
    secondary: "bg-secondary/10 border-secondary",
    accent: "bg-accent/10 border-accent",
  };

  return (
    <div 
      className={cn(
        "relative p-6 border-4 hard-shadow",
        variants[variant],
        className
      )}
      {...props}
    >
      {/* Inner highlights to simulate 3D pixel effect */}
      <div className="absolute inset-0 border-t-4 border-l-4 border-white/50 pointer-events-none" />
      <div className="absolute inset-0 border-b-4 border-r-4 border-black/10 pointer-events-none" />
      
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
}
