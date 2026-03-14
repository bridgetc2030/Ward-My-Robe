import { useState } from "react";
import { cn } from "@/lib/utils";
import { Image as ImageIcon, AlertTriangle } from "lucide-react";

interface ImageFrameProps {
  src?: string;
  alt: string;
  color?: string;
  className?: string;
}

export function ImageFrame({ src, alt, color, className }: ImageFrameProps) {
  const [error, setError] = useState(false);

  return (
    <div className={cn("relative flex flex-col items-center gap-2", className)}>
      <div 
        className={cn(
          "w-48 h-48 sm:w-64 sm:h-64 flex items-center justify-center overflow-hidden bg-black/50 m-1 relative group",
          color ? "pixel-border" : "pixel-border"
        )}
        style={color ? { boxShadow: `inset -4px 0 0 0 rgba(0,0,0,0.5), inset 0 -4px 0 0 rgba(0,0,0,0.5), inset 4px 0 0 0 rgba(255,255,255,0.3), inset 0 4px 0 0 rgba(255,255,255,0.3), 0 0 0 4px ${color}` } : undefined}
      >
        {src && !error ? (
          <img 
            src={src} 
            alt={alt} 
            onError={() => setError(true)}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-muted-foreground opacity-50">
            {error ? <AlertTriangle className="w-12 h-12 mb-2 text-destructive" /> : <ImageIcon className="w-12 h-12 mb-2" />}
            <span className="font-pixel text-xs text-center px-4">
              {error ? "IMAGE NOT FOUND" : "NO IMAGE"}
            </span>
          </div>
        )}
      </div>
      
      {color && (
        <div className="flex items-center gap-2 mt-2">
          <div 
            className="w-6 h-6 pixel-border m-0.5" 
            style={{ backgroundColor: color }}
            title={`Dominant color: ${color}`}
          />
          <span className="font-pixel text-xs uppercase opacity-70 tracking-widest">{color}</span>
        </div>
      )}
    </div>
  );
}
