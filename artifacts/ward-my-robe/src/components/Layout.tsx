import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { path: "/", label: "MATCH CHECKER" },
    { path: "/wardrobe", label: "MY WARDROBE" }
  ];

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col relative overflow-hidden">
      {/* Decorative floating stars/pixels */}
      <div className="fixed inset-0 pointer-events-none opacity-20 z-0">
        <img src={`${import.meta.env.BASE_URL}images/retro-stars.png`} alt="" className="absolute top-10 left-10 w-32 h-32 pixelated animate-pulse" />
        <img src={`${import.meta.env.BASE_URL}images/retro-stars.png`} alt="" className="absolute bottom-20 right-10 w-48 h-48 pixelated animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      <header className="w-full border-b-4 border-primary/50 bg-black/50 backdrop-blur-sm z-10 sticky top-0">
        <div className="max-w-5xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3 group cursor-pointer hover:scale-105 transition-transform">
            <img 
              src={`${import.meta.env.BASE_URL}images/pixel-hanger.png`} 
              alt="Logo" 
              className="w-10 h-10 pixelated group-hover:drop-shadow-[0_0_10px_hsl(var(--secondary))]" 
            />
            <h1 className="text-3xl font-pixel font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-accent neon-text-primary tracking-widest">
              WARD-MY-ROBE
            </h1>
          </Link>

          <nav className="flex gap-2">
            {navItems.map((item) => {
              const isActive = location === item.path;
              return (
                <Link key={item.path} href={item.path}>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={cn(
                      "px-4 py-2 font-pixel text-sm uppercase tracking-widest transition-all cursor-pointer",
                      isActive 
                        ? "bg-secondary text-secondary-foreground pixel-border-secondary neon-box-secondary" 
                        : "bg-card text-muted-foreground pixel-border hover:text-white hover:border-primary"
                    )}
                  >
                    {item.label}
                  </motion.button>
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto p-4 sm:p-6 lg:p-8 z-10 relative">
        {children}
      </main>

      <footer className="w-full py-6 text-center text-muted-foreground/50 font-pixel text-xs z-10">
        <p>INSERT COIN TO CONTINUE • © 198X WARD-MY-ROBE</p>
      </footer>
    </div>
  );
}
