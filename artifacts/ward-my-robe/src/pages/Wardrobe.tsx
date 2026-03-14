import { useState } from "react";
import { Layout } from "@/components/Layout";
import { PixelButton } from "@/components/PixelButton";
import { PixelCard } from "@/components/PixelCard";
import { OutfitDisplay } from "@/components/OutfitDisplay";
import { useGetOutfits, useDeleteOutfit, useGetRandomOutfit } from "@/hooks/use-outfits";
import { AnimatePresence, motion } from "framer-motion";
import { Dices, X, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Wardrobe() {
  const { data: outfits, isLoading, isError } = useGetOutfits();
  const deleteMutation = useDeleteOutfit();
  const { toast } = useToast();
  
  const [showRandomModal, setShowRandomModal] = useState(false);
  const { data: randomOutfit, refetch: fetchRandom, isFetching: isFetchingRandom } = useGetRandomOutfit({
    query: { enabled: false } // only fetch when button clicked
  });

  const handleDelete = (id: number) => {
    deleteMutation.mutate({ id }, {
      onSuccess: () => {
        toast({
          title: "DELETED",
          description: "Outfit removed from wardrobe.",
        });
      }
    });
  };

  const handleAutoDress = async () => {
    if (!outfits || outfits.length === 0) {
      toast({
        title: "WARDROBE EMPTY",
        description: "Save some outfits first!",
        variant: "destructive"
      });
      return;
    }
    setShowRandomModal(true);
    await fetchRandom();
  };

  return (
    <Layout>
      <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-4">
        <h2 className="text-4xl font-pixel neon-text-primary text-primary tracking-widest uppercase">
          INVENTORY
        </h2>
        
        <PixelButton 
          variant="accent" 
          onClick={handleAutoDress}
          className="animate-pulse shadow-[0_0_20px_hsl(var(--accent))]"
        >
          <Dices className="w-6 h-6 mr-2 inline" />
          AUTO-DRESS ME!
        </PixelButton>
      </div>

      {isLoading && (
        <div className="w-full flex justify-center py-20">
          <Loader2 className="w-12 h-12 text-primary animate-spin" />
        </div>
      )}

      {isError && (
        <PixelCard variant="destructive" className="text-center py-10">
          <p className="text-xl font-pixel">ERROR LOADING WARDROBE DATA</p>
        </PixelCard>
      )}

      {outfits && outfits.length === 0 && (
        <PixelCard className="text-center py-20 bg-black/20 border-dashed border-4 border-muted">
          <p className="text-2xl font-pixel text-muted-foreground mb-4">INVENTORY EMPTY</p>
          <p className="text-sm font-sans text-muted-foreground/70">Go to the Match Checker to save some outfits!</p>
        </PixelCard>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <AnimatePresence>
          {outfits?.map((outfit) => (
            <OutfitDisplay 
              key={outfit.id} 
              outfit={outfit} 
              onDelete={handleDelete}
              isDeleting={deleteMutation.isPending && deleteMutation.variables?.id === outfit.id}
            />
          ))}
        </AnimatePresence>
      </div>

      {/* AUTO DRESS MODAL */}
      <AnimatePresence>
        {showRandomModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/90 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 50 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 50 }}
              className="w-full max-w-2xl relative"
            >
              <button 
                onClick={() => setShowRandomModal(false)}
                className="absolute -top-12 right-0 p-2 text-white hover:text-secondary transition-colors"
              >
                <X className="w-8 h-8" />
              </button>

              <div className="text-center mb-6">
                <h3 className="text-3xl font-pixel text-accent neon-text-accent mb-2">TODAY'S PICK</h3>
                <p className="font-sans text-muted-foreground">The computer has chosen your destiny.</p>
              </div>

              {isFetchingRandom ? (
                <PixelCard variant="accent" glow className="py-32 flex flex-col items-center justify-center">
                  <Dices className="w-16 h-16 text-accent animate-spin mb-4" />
                  <p className="font-pixel text-xl tracking-widest animate-pulse">ROLLING RNG...</p>
                </PixelCard>
              ) : randomOutfit ? (
                <OutfitDisplay outfit={randomOutfit} />
              ) : (
                <PixelCard variant="destructive">
                  <p className="text-center font-pixel">Failed to draw an outfit.</p>
                </PixelCard>
              )}
              
              {!isFetchingRandom && randomOutfit && (
                <div className="mt-6 flex justify-center">
                  <PixelButton variant="secondary" onClick={() => fetchRandom()}>
                    <Dices className="w-5 h-5 mr-2 inline" /> REROLL
                  </PixelButton>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </Layout>
  );
}
