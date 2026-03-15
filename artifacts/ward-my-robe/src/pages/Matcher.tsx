import { useState } from "react";
import { Layout } from "@/components/Layout";
import { PixelCard } from "@/components/PixelCard";
import { PixelButton } from "@/components/PixelButton";
import { PixelInput } from "@/components/PixelInput";
import { useGetWardrobeItems, useMatchOutfit, useSaveOutfit } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, ChevronDown, Save } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";

export default function Matcher() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: items, isLoading } = useGetWardrobeItems();
  
  const [topId, setTopId] = useState<number | "">("");
  const [bottomId, setBottomId] = useState<number | "">("");
  const [outfitName, setOutfitName] = useState("");
  const [showSave, setShowSave] = useState(false);

  const matchMutation = useMatchOutfit();
  const saveMutation = useSaveOutfit();

  const tops = items?.filter(i => i.type === "top") || [];
  const bottoms = items?.filter(i => i.type === "bottom") || [];

  const handleMatch = () => {
    if (!topId || !bottomId) {
      toast({ title: "HOLD UP!", description: "Select both a top and a bottom first.", variant: "destructive" });
      return;
    }
    matchMutation.mutate(
      { data: { topId: Number(topId), bottomId: Number(bottomId) } },
      {
        onSuccess: () => {
          setShowSave(false);
          setOutfitName("");
        }
      }
    );
  };

  const handleSave = () => {
    if (!topId || !bottomId || !outfitName) {
      toast({ title: "MISSING INFO", description: "Provide a name for your outfit!", variant: "destructive" });
      return;
    }

    saveMutation.mutate(
      { data: { topId: Number(topId), bottomId: Number(bottomId), name: outfitName } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["/api/outfits"] });
          toast({ title: "SUCCESS!", description: "Outfit saved to your collection!", className: "bg-success text-black border-success" });
          setShowSave(false);
        }
      }
    );
  };

  const selectedTop = tops.find(t => t.id === Number(topId));
  const selectedBottom = bottoms.find(b => b.id === Number(bottomId));

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <h2 className="text-4xl font-pixel text-accent neon-text-accent uppercase tracking-widest text-center mb-10">
          OUTFIT MATCHER
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
          {/* Top Selector */}
          <PixelCard className="flex flex-col gap-4">
            <label className="font-pixel text-lg text-primary uppercase">SELECT A TOP</label>
            <div className="relative border-4 border-border bg-white">
              <select
                className="w-full p-3 font-sans appearance-none bg-transparent focus:outline-none"
                value={topId}
                onChange={(e) => setTopId(e.target.value ? Number(e.target.value) : "")}
              >
                <option value="">-- Choose Top --</option>
                {tops.map(t => (
                  <option key={t.id} value={t.id}>{t.name} ({t.color})</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-3 w-6 h-6 pointer-events-none text-foreground/50" />
            </div>
            {selectedTop ? (
              <div className="aspect-square border-4 border-border mt-2 p-2 bg-gray-50">
                <img src={selectedTop.imageUrl} alt={selectedTop.name} className="w-full h-full object-cover" />
              </div>
            ) : (
              <div className="aspect-square border-4 border-dashed border-border/50 mt-2 flex items-center justify-center bg-gray-50/50">
                <span className="font-pixel text-muted-foreground">NO TOP</span>
              </div>
            )}
          </PixelCard>

          {/* Bottom Selector */}
          <PixelCard className="flex flex-col gap-4">
            <label className="font-pixel text-lg text-secondary uppercase">SELECT A BOTTOM</label>
            <div className="relative border-4 border-border bg-white">
              <select
                className="w-full p-3 font-sans appearance-none bg-transparent focus:outline-none"
                value={bottomId}
                onChange={(e) => setBottomId(e.target.value ? Number(e.target.value) : "")}
              >
                <option value="">-- Choose Bottom --</option>
                {bottoms.map(b => (
                  <option key={b.id} value={b.id}>{b.name} ({b.color})</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-3 w-6 h-6 pointer-events-none text-foreground/50" />
            </div>
            {selectedBottom ? (
              <div className="aspect-square border-4 border-border mt-2 p-2 bg-gray-50">
                <img src={selectedBottom.imageUrl} alt={selectedBottom.name} className="w-full h-full object-cover" />
              </div>
            ) : (
              <div className="aspect-square border-4 border-dashed border-border/50 mt-2 flex items-center justify-center bg-gray-50/50">
                <span className="font-pixel text-muted-foreground">NO BOTTOM</span>
              </div>
            )}
          </PixelCard>
        </div>

        <div className="flex justify-center mb-10">
          <PixelButton 
            variant="accent" 
            size="lg" 
            onClick={handleMatch}
            disabled={matchMutation.isPending || !topId || !bottomId}
            className="w-full md:w-auto md:min-w-[300px]"
          >
            {matchMutation.isPending ? "CALCULATING..." : "CHECK MATCH!"}
          </PixelButton>
        </div>

        {/* RESULTS */}
        <AnimatePresence mode="wait">
          {matchMutation.data && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <PixelCard variant={matchMutation.data.isMatching ? "success" : "destructive"} className="text-center overflow-hidden">
                <h3 className={`text-5xl md:text-6xl font-pixel mb-6 ${matchMutation.data.isMatching ? 'text-success neon-text-success' : 'text-destructive neon-text-destructive'}`}>
                  {matchMutation.data.isMatching ? "MATCHING! 💜" : "NOT MATCHING :("}
                </h3>
                
                <div className="inline-block bg-white text-foreground font-pixel px-4 py-2 border-4 border-border mb-6">
                  {matchMutation.data.harmonyType}
                </div>

                <div className="bg-white/50 p-6 border-2 border-dashed border-foreground/20 max-w-2xl mx-auto mb-8">
                  <p className="font-sans text-lg">{matchMutation.data.reason}</p>
                </div>

                {matchMutation.data.isMatching && !showSave && (
                  <PixelButton variant="primary" onClick={() => setShowSave(true)}>
                    <Save className="w-5 h-5 mr-2 inline" /> SAVE OUTFIT
                  </PixelButton>
                )}

                <AnimatePresence>
                  {showSave && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      className="max-w-md mx-auto bg-white p-6 border-4 border-border hard-shadow mt-4 text-left"
                    >
                      <h4 className="font-pixel text-lg mb-4 uppercase">Name Your Creation</h4>
                      <PixelInput 
                        placeholder="e.g. Neon Cyber Tuesday"
                        value={outfitName}
                        onChange={e => setOutfitName(e.target.value)}
                        className="mb-4"
                      />
                      <div className="flex gap-4">
                        <PixelButton variant="secondary" className="flex-1" onClick={() => setShowSave(false)}>CANCEL</PixelButton>
                        <PixelButton variant="success" className="flex-1" onClick={handleSave} disabled={saveMutation.isPending}>
                          {saveMutation.isPending ? "SAVING..." : "CONFIRM"}
                        </PixelButton>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

              </PixelCard>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </Layout>
  );
}
