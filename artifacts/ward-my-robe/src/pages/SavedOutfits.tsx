import { useState } from "react";
import { Layout } from "@/components/Layout";
import { PixelCard } from "@/components/PixelCard";
import { PixelButton } from "@/components/PixelButton";
import { useGetOutfits, useDeleteOutfit, useGetRandomOutfit } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Trash2, Dices, X, Loader2, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function SavedOutfits() {
  const queryClient = useQueryClient();
  const { data: outfits, isLoading } = useGetOutfits();
  const deleteMutation = useDeleteOutfit();
  
  const [showRandom, setShowRandom] = useState(false);
  const { data: randomOutfit, refetch: fetchRandom, isFetching: isRolling } = useGetRandomOutfit(
    undefined, 
    { query: { enabled: false } }
  );

  const handleDelete = (id: number) => {
    deleteMutation.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/outfits"] });
      }
    });
  };

  const handleAutoDress = async () => {
    if (!outfits || outfits.length === 0) return;
    setShowRandom(true);
    await fetchRandom();
  };

  return (
    <Layout>
      <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-6">
        <h2 className="text-4xl font-pixel text-secondary neon-text-secondary uppercase tracking-widest">
          SAVED OUTFITS
        </h2>
        
        <PixelButton 
          variant="accent" 
          size="lg"
          onClick={handleAutoDress}
          disabled={!outfits || outfits.length === 0}
          className="animate-pulse shadow-[0_0_20px_hsl(var(--accent))]"
        >
          <Dices className="w-6 h-6 mr-2" /> AUTO-DRESS ME!
        </PixelButton>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="w-12 h-12 text-primary animate-spin" />
        </div>
      ) : outfits && outfits.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <AnimatePresence>
            {outfits.map(outfit => (
              <motion.div
                key={outfit.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
              >
                <PixelCard className="flex flex-col h-full bg-white relative group">
                  <button
                    onClick={() => handleDelete(outfit.id)}
                    className="absolute -top-4 -right-4 w-10 h-10 bg-destructive text-white border-4 border-border flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-20 hover:scale-110 hard-shadow"
                    title="Delete Outfit"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>

                  <div className="flex gap-2 mb-4 flex-1">
                    <div className="flex-1 aspect-[3/4] bg-gray-100 border-4 border-border overflow-hidden relative">
                      <div className="absolute top-0 left-0 w-full bg-primary/80 backdrop-blur-sm text-white font-pixel text-[10px] text-center py-1">TOP</div>
                      <img src={outfit.topItem.imageUrl} className="w-full h-full object-cover" alt={outfit.topItem.name} />
                    </div>
                    <div className="flex-1 aspect-[3/4] bg-gray-100 border-4 border-border overflow-hidden relative">
                      <div className="absolute top-0 left-0 w-full bg-secondary/80 backdrop-blur-sm text-white font-pixel text-[10px] text-center py-1">BOTTOM</div>
                      <img src={outfit.bottomItem.imageUrl} className="w-full h-full object-cover" alt={outfit.bottomItem.name} />
                    </div>
                  </div>
                  
                  <div className="text-center pt-2 border-t-4 border-border/10">
                    <h4 className="font-pixel text-xl text-primary">{outfit.name}</h4>
                  </div>
                </PixelCard>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <PixelCard className="text-center py-32 bg-white/50 border-dashed">
          <p className="font-pixel text-2xl text-muted-foreground uppercase mb-4">NO OUTFITS SAVED YET</p>
          <p className="font-sans text-lg text-muted-foreground">Go to the Matcher to create and save some stunning looks!</p>
        </PixelCard>
      )}

      {/* AUTO DRESS MODAL */}
      <AnimatePresence>
        {showRandom && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, y: 50, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 50, scale: 0.9 }}
              className="w-full max-w-2xl relative"
            >
              <button 
                onClick={() => setShowRandom(false)}
                className="absolute -top-12 right-0 p-2 text-foreground hover:text-destructive transition-colors"
              >
                <X className="w-10 h-10" />
              </button>

              <PixelCard variant="primary" className="border-8 flex flex-col items-center bg-white">
                <div className="text-center mb-8">
                  <h3 className="text-4xl font-pixel text-primary neon-text-primary flex items-center justify-center gap-3">
                    <Sparkles className="w-8 h-8" /> DESTINY CHOSE <Sparkles className="w-8 h-8" />
                  </h3>
                </div>

                {isRolling ? (
                  <div className="py-20 flex flex-col items-center gap-4">
                    <Dices className="w-20 h-20 text-accent animate-spin" />
                    <p className="font-pixel text-2xl animate-pulse">ROLLING...</p>
                  </div>
                ) : randomOutfit ? (
                  <div className="w-full flex flex-col items-center">
                    <div className="w-full max-w-md flex gap-4 mb-6">
                      <div className="flex-1 aspect-[3/4] border-4 border-border hard-shadow">
                        <img src={randomOutfit.topItem.imageUrl} className="w-full h-full object-cover" alt="Top" />
                      </div>
                      <div className="flex-1 aspect-[3/4] border-4 border-border hard-shadow">
                        <img src={randomOutfit.bottomItem.imageUrl} className="w-full h-full object-cover" alt="Bottom" />
                      </div>
                    </div>
                    <h4 className="font-pixel text-3xl text-secondary mb-8 bg-secondary/10 px-6 py-2 border-4 border-secondary border-dashed">
                      {randomOutfit.name}
                    </h4>
                    <PixelButton variant="accent" size="lg" onClick={() => fetchRandom()}>
                      <Dices className="w-6 h-6 mr-2" /> REROLL AGAIN
                    </PixelButton>
                  </div>
                ) : (
                  <p className="font-pixel text-destructive">Failed to pick an outfit.</p>
                )}
              </PixelCard>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </Layout>
  );
}
