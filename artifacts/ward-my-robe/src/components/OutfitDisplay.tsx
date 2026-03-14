import { Outfit } from "@workspace/api-client-react";
import { ImageFrame } from "./ImageFrame";
import { PixelCard } from "./PixelCard";
import { PixelButton } from "./PixelButton";
import { Trash2 } from "lucide-react";
import { motion } from "framer-motion";

interface OutfitDisplayProps {
  outfit: Outfit;
  onDelete?: (id: number) => void;
  isDeleting?: boolean;
}

export function OutfitDisplay({ outfit, onDelete, isDeleting }: OutfitDisplayProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ type: "spring", stiffness: 300, damping: 25 }}
    >
      <PixelCard variant="primary" className="flex flex-col items-center text-center relative overflow-hidden group">
        
        {/* Delete Button (if provided) */}
        {onDelete && (
          <button 
            onClick={() => onDelete(outfit.id)}
            disabled={isDeleting}
            className="absolute top-2 right-2 p-2 bg-destructive text-destructive-foreground pixel-border-destructive opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-50 z-10 hover:shadow-[0_0_10px_hsl(var(--destructive))]"
            title="Delete Outfit"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}

        <h3 className="text-2xl font-bold neon-text-primary mb-4 w-full truncate px-8">
          {outfit.name}
        </h3>

        <div className="flex flex-row gap-4 sm:gap-8 justify-center mb-6">
          <ImageFrame 
            src={outfit.shirtUrl} 
            alt="Shirt" 
            color={outfit.shirtColor}
            className="scale-75 sm:scale-100 origin-top"
          />
          <ImageFrame 
            src={outfit.pantsUrl} 
            alt="Pants" 
            color={outfit.pantsColor}
            className="scale-75 sm:scale-100 origin-top"
          />
        </div>

        <div className="w-full bg-black/40 p-4 pixel-border mb-4">
          <div className="flex justify-between items-center mb-2">
            <span className="font-pixel text-secondary uppercase text-sm">Match Score:</span>
            <span className="font-pixel text-xl text-white">
              {outfit.matchScore}%
            </span>
          </div>
          
          <div className="w-full h-4 bg-background pixel-border p-0.5 mb-4">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${outfit.matchScore}%` }}
              transition={{ duration: 1, delay: 0.2 }}
              className="h-full bg-gradient-to-r from-secondary to-primary"
            />
          </div>

          <p className="font-sans text-sm text-foreground/80 italic">
            "{outfit.advice}"
          </p>
        </div>

      </PixelCard>
    </motion.div>
  );
}
