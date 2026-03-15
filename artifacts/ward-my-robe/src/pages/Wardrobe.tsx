import { useState } from "react";
import { Layout } from "@/components/Layout";
import { PixelCard } from "@/components/PixelCard";
import { PixelInput } from "@/components/PixelInput";
import { PixelButton } from "@/components/PixelButton";
import { ColorSwatch } from "@/components/ColorSwatch";
import { useGetWardrobeItems, useAddWardrobeItem, useDeleteWardrobeItem } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Trash2, Plus, Shirt, GripHorizontal, AlignEndHorizontal, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Wardrobe() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<"all" | "top" | "bottom">("all");
  
  // Form State
  const [name, setName] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [type, setType] = useState<"top" | "bottom">("top");
  const [color, setColor] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const { data: items, isLoading } = useGetWardrobeItems();
  const addMutation = useAddWardrobeItem();
  const deleteMutation = useDeleteWardrobeItem();

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !imageUrl || !color) {
      setErrorMsg("All fields are required!");
      return;
    }
    
    addMutation.mutate(
      { data: { name, imageUrl, type, color } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["/api/wardrobe"] });
          setName("");
          setImageUrl("");
          setColor("");
          setErrorMsg("");
        },
        onError: () => {
          setErrorMsg("Failed to add item. Check URL or try again.");
        }
      }
    );
  };

  const handleDelete = (id: number) => {
    deleteMutation.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["/api/wardrobe"] });
        }
      }
    );
  };

  const filteredItems = items?.filter(item => filter === "all" || item.type === filter) || [];

  return (
    <Layout>
      <div className="flex items-center gap-4 mb-8">
        <h2 className="text-4xl font-pixel text-primary neon-text-primary uppercase tracking-widest">
          MY WARDROBE
        </h2>
        <img src={`${import.meta.env.BASE_URL}images/pixel-sparkles.png`} alt="Sparkles" className="w-8 h-8 animate-pulse" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* ADD ITEM FORM */}
        <div className="lg:col-span-4">
          <PixelCard variant="secondary" className="sticky top-24">
            <h3 className="text-xl font-pixel mb-6 flex items-center gap-2 uppercase">
              <Plus className="w-5 h-5" /> Add New Item
            </h3>
            
            <form onSubmit={handleAdd} className="flex flex-col gap-5">
              <PixelInput
                label="Item Name"
                placeholder="e.g. Vintage Blue Jeans"
                value={name}
                onChange={e => setName(e.target.value)}
              />
              
              <PixelInput
                label="Image URL"
                placeholder="https://example.com/image.jpg"
                type="url"
                value={imageUrl}
                onChange={e => setImageUrl(e.target.value)}
              />
              
              <div className="flex flex-col gap-2">
                <label className="font-pixel text-sm tracking-widest text-foreground/80 uppercase">
                  Item Type
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setType("top")}
                    className={`flex-1 py-2 font-pixel text-sm border-2 transition-all ${
                      type === "top" ? "bg-primary text-white border-primary" : "bg-white border-border hover:bg-gray-100"
                    }`}
                  >
                    TOP
                  </button>
                  <button
                    type="button"
                    onClick={() => setType("bottom")}
                    className={`flex-1 py-2 font-pixel text-sm border-2 transition-all ${
                      type === "bottom" ? "bg-secondary text-white border-secondary" : "bg-white border-border hover:bg-gray-100"
                    }`}
                  >
                    BOTTOM
                  </button>
                </div>
              </div>

              <PixelInput
                label="Dominant Color"
                placeholder="e.g. blue, black, pastel pink"
                value={color}
                onChange={e => setColor(e.target.value)}
              />

              {errorMsg && <p className="font-pixel text-destructive text-sm">{errorMsg}</p>}

              <PixelButton type="submit" variant="primary" disabled={addMutation.isPending} className="mt-2 w-full">
                {addMutation.isPending ? "ADDING..." : "ADD TO WARDROBE"}
              </PixelButton>
            </form>
          </PixelCard>
        </div>

        {/* GALLERY */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          
          {/* Filters */}
          <div className="flex flex-wrap gap-3 p-2 bg-card border-4 border-border hard-shadow inline-flex">
            <button 
              onClick={() => setFilter("all")}
              className={`px-4 py-2 font-pixel text-sm uppercase flex items-center gap-2 transition-colors ${filter === "all" ? "bg-foreground text-background" : "hover:bg-gray-100"}`}
            >
              <GripHorizontal className="w-4 h-4" /> ALL
            </button>
            <button 
              onClick={() => setFilter("top")}
              className={`px-4 py-2 font-pixel text-sm uppercase flex items-center gap-2 transition-colors ${filter === "top" ? "bg-primary text-white" : "hover:bg-primary/10 text-primary"}`}
            >
              <Shirt className="w-4 h-4" /> TOPS
            </button>
            <button 
              onClick={() => setFilter("bottom")}
              className={`px-4 py-2 font-pixel text-sm uppercase flex items-center gap-2 transition-colors ${filter === "bottom" ? "bg-secondary text-white" : "hover:bg-secondary/10 text-secondary"}`}
            >
              <AlignEndHorizontal className="w-4 h-4" /> BOTTOMS
            </button>
          </div>

          {isLoading ? (
            <div className="flex justify-center items-center py-20">
              <Loader2 className="w-12 h-12 text-primary animate-spin" />
            </div>
          ) : filteredItems.length === 0 ? (
            <PixelCard className="text-center py-20 bg-white/50 border-dashed">
              <p className="font-pixel text-xl text-muted-foreground uppercase">NO ITEMS FOUND</p>
              <p className="font-sans text-muted-foreground mt-2">Add some clothing to your wardrobe!</p>
            </PixelCard>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              <AnimatePresence>
                {filteredItems.map((item) => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className="relative group bg-white border-4 border-border hard-shadow p-3 flex flex-col gap-3"
                  >
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="absolute -top-3 -right-3 w-8 h-8 bg-destructive text-white border-2 border-border flex items-center justify-center rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-10 hover:scale-110"
                      title="Delete Item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    
                    <div className="aspect-square bg-gray-100 border-2 border-border overflow-hidden relative">
                      <div className={`absolute top-2 left-2 z-10 px-2 py-1 text-[10px] font-pixel text-white border-2 border-border uppercase ${item.type === 'top' ? 'bg-primary' : 'bg-secondary'}`}>
                        {item.type}
                      </div>
                      <img 
                        src={item.imageUrl} 
                        alt={item.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=400&q=80"; // fallback generic clothing placeholder
                        }}
                      />
                    </div>
                    
                    <div>
                      <h4 className="font-pixel text-lg truncate" title={item.name}>{item.name}</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <ColorSwatch color={item.color} size="sm" />
                        <span className="font-sans text-sm text-muted-foreground capitalize">{item.color}</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}

        </div>
      </div>
    </Layout>
  );
}
