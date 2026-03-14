import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Layout } from "@/components/Layout";
import { PixelCard } from "@/components/PixelCard";
import { PixelInput } from "@/components/PixelInput";
import { PixelButton } from "@/components/PixelButton";
import { ImageFrame } from "@/components/ImageFrame";
import { useAnalyzeOutfit, useSaveOutfit } from "@/hooks/use-outfits";
import { useToast } from "@/hooks/use-toast";
import { Save, Sparkles, AlertTriangle } from "lucide-react";

export default function Home() {
  const [shirtUrl, setShirtUrl] = useState("");
  const [pantsUrl, setPantsUrl] = useState("");
  const [outfitName, setOutfitName] = useState("");
  const [showSaveForm, setShowSaveForm] = useState(false);

  const { toast } = useToast();
  
  const analyzeMutation = useAnalyzeOutfit();
  const saveMutation = useSaveOutfit();

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shirtUrl || !pantsUrl) {
      toast({
        title: "ERROR",
        description: "Please enter both URLs.",
        variant: "destructive",
      });
      return;
    }

    analyzeMutation.mutate({
      data: { shirtUrl, pantsUrl }
    }, {
      onError: (err) => {
        toast({
          title: "API ERROR",
          description: err.error || "Failed to analyze outfit.",
          variant: "destructive",
        });
      },
      onSuccess: () => {
        setShowSaveForm(false);
        setOutfitName("");
      }
    });
  };

  const handleSave = () => {
    if (!analyzeMutation.data) return;
    if (!outfitName.trim()) {
      toast({
        title: "NAME REQUIRED",
        description: "Give your awesome outfit a name!",
        variant: "destructive",
      });
      return;
    }

    saveMutation.mutate({
      data: {
        shirtUrl,
        pantsUrl,
        name: outfitName,
        shirtColor: analyzeMutation.data.shirtColor,
        pantsColor: analyzeMutation.data.pantsColor,
        matchScore: analyzeMutation.data.matchScore,
        isMatching: analyzeMutation.data.isMatching,
        advice: analyzeMutation.data.advice
      }
    }, {
      onSuccess: () => {
        toast({
          title: "OUTFIT SAVED!",
          description: "Check your wardrobe.",
          className: "bg-success text-success-foreground pixel-border-success",
        });
        setShowSaveForm(false);
      },
      onError: (err) => {
        toast({
          title: "SAVE FAILED",
          description: err.error || "Could not save outfit.",
          variant: "destructive",
        });
      }
    });
  };

  const isAnalyzing = analyzeMutation.isPending;
  const result = analyzeMutation.data;

  return (
    <Layout>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        
        {/* INPUT SECTION */}
        <PixelCard variant="secondary" glow className="flex flex-col gap-6">
          <div className="flex items-center gap-3 border-b-2 border-secondary/30 pb-4 mb-2">
            <Sparkles className="w-6 h-6 text-secondary" />
            <h2 className="text-2xl neon-text-secondary uppercase">New Combo</h2>
          </div>
          
          <form onSubmit={handleAnalyze} className="flex flex-col gap-6">
            <div className="bg-black/30 p-4 pixel-border">
              <PixelInput
                label="Shirt Image URL"
                placeholder="https://example.com/shirt.jpg"
                value={shirtUrl}
                onChange={(e) => setShirtUrl(e.target.value)}
                type="url"
                required
              />
            </div>

            <div className="bg-black/30 p-4 pixel-border">
              <PixelInput
                label="Pants/Skirt Image URL"
                placeholder="https://example.com/pants.jpg"
                value={pantsUrl}
                onChange={(e) => setPantsUrl(e.target.value)}
                type="url"
                required
              />
            </div>

            <PixelButton 
              type="submit" 
              variant="primary" 
              disabled={isAnalyzing}
              className="mt-4 w-full py-4 text-xl"
            >
              {isAnalyzing ? "SCANNING PIXELS..." : "CHECK MATCH!"}
            </PixelButton>
          </form>
        </PixelCard>

        {/* RESULTS SECTION */}
        <AnimatePresence mode="wait">
          {result ? (
            <motion.div
              key="results"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex flex-col gap-6"
            >
              <PixelCard 
                variant={result.isMatching ? "success" : "destructive"} 
                glow
                className="flex flex-col items-center text-center"
              >
                <motion.h2 
                  initial={{ scale: 0.5 }}
                  animate={{ scale: 1 }}
                  className={`text-5xl md:text-6xl font-black mb-8 -rotate-2 ${
                    result.isMatching ? 'neon-text-success text-success' : 'neon-text-destructive text-destructive'
                  }`}
                >
                  {result.isMatching ? "MATCHING! 💜" : "NOT MATCHING :("}
                </motion.h2>

                <div className="flex flex-col sm:flex-row gap-6 items-center justify-center w-full mb-8 relative">
                  <ImageFrame 
                    src={shirtUrl} 
                    alt="Shirt" 
                    color={result.shirtColor} 
                  />
                  
                  <div className="bg-black pixel-border p-3 z-10 flex flex-col items-center sm:absolute sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2">
                    <span className="font-pixel text-xl font-bold text-white mb-1">VS</span>
                    <span className="font-pixel text-xs text-secondary">{result.harmonyType}</span>
                  </div>

                  <ImageFrame 
                    src={pantsUrl} 
                    alt="Pants" 
                    color={result.pantsColor} 
                  />
                </div>

                <div className="w-full bg-black/40 p-6 pixel-border mb-6">
                  <h3 className="font-pixel text-lg text-primary mb-2">STYLE AI ADVICE:</h3>
                  <p className="font-sans text-lg text-white leading-relaxed">
                    "{result.advice}"
                  </p>
                </div>

                {result.isMatching && !showSaveForm && (
                  <PixelButton 
                    variant="accent" 
                    onClick={() => setShowSaveForm(true)}
                    className="w-full sm:w-auto"
                  >
                    <Save className="w-5 h-5 mr-2 inline" />
                    SAVE OUTFIT
                  </PixelButton>
                )}

                {/* SAVE FORM */}
                <AnimatePresence>
                  {showSaveForm && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="w-full overflow-hidden"
                    >
                      <div className="bg-black/50 p-6 pixel-border mt-4 flex flex-col gap-4">
                        <PixelInput
                          label="NAME YOUR OUTFIT"
                          placeholder="e.g. Neon Cyberpunk Tuesday"
                          value={outfitName}
                          onChange={(e) => setOutfitName(e.target.value)}
                          maxLength={30}
                        />
                        <div className="flex gap-4">
                          <PixelButton 
                            variant="secondary" 
                            className="flex-1"
                            onClick={() => setShowSaveForm(false)}
                          >
                            CANCEL
                          </PixelButton>
                          <PixelButton 
                            variant="success" 
                            className="flex-1"
                            onClick={handleSave}
                            disabled={saveMutation.isPending}
                          >
                            {saveMutation.isPending ? "SAVING..." : "CONFIRM"}
                          </PixelButton>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </PixelCard>
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="h-full min-h-[400px] flex items-center justify-center opacity-50"
            >
              <div className="text-center font-pixel">
                <AlertTriangle className="w-16 h-16 mx-auto mb-4 text-primary animate-pulse" />
                <p className="text-xl tracking-widest">AWAITING INPUT...</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
}
