import React from "react";
import { cn } from "@/lib/utils";

interface ColorSwatchProps {
  color: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function ColorSwatch({ color, className, size = "md" }: ColorSwatchProps) {
  const sizes = {
    sm: "w-4 h-4",
    md: "w-6 h-6",
    lg: "w-8 h-8",
  };

  return (
    <div 
      className={cn(
        "rounded-full border-2 border-border shadow-sm inline-block",
        sizes[size],
        className
      )}
      style={{ backgroundColor: color }}
      title={color}
    />
  );
}
