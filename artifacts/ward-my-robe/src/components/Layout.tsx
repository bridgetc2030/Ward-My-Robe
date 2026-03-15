import React from "react";
import { Navbar } from "./Navbar";
import { motion } from "framer-motion";

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-8 md:py-12 relative">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
        >
          {children}
        </motion.div>
      </main>

      <footer className="w-full py-8 text-center border-t-4 border-border bg-card mt-auto">
        <p className="font-pixel text-muted-foreground uppercase tracking-widest animate-pulse">
          INSERT COIN TO CONTINUE • 198X WARD-MY-ROBE
        </p>
      </footer>
    </div>
  );
}
