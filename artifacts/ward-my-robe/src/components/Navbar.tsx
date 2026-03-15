import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Shirt, CheckCircle2, CloudSun, LayoutGrid } from "lucide-react";

export function Navbar() {
  const [location] = useLocation();

  const links = [
    { href: "/wardrobe", label: "WARDROBE", icon: <Shirt className="w-4 h-4" /> },
    { href: "/matcher", label: "MATCHER", icon: <CheckCircle2 className="w-4 h-4" /> },
    { href: "/weather", label: "WEATHER", icon: <CloudSun className="w-4 h-4" /> },
    { href: "/saved", label: "SAVED", icon: <LayoutGrid className="w-4 h-4" /> },
  ];

  return (
    <nav className="w-full bg-card border-b-4 border-border sticky top-0 z-50 shadow-md">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-center py-4 gap-4">
          <Link href="/wardrobe" className="flex items-center gap-3 group cursor-pointer">
            <img src={`${import.meta.env.BASE_URL}images/pixel-hanger.png`} alt="Logo" className="w-10 h-10 group-hover:animate-bounce" />
            <h1 className="text-3xl font-pixel text-primary neon-text-primary uppercase tracking-widest">
              WARD-MY-ROBE
            </h1>
          </Link>

          <div className="flex flex-wrap justify-center gap-2 md:gap-4">
            {links.map((link) => {
              const isActive = location === link.href || (location === "/" && link.href === "/wardrobe");
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "font-pixel text-sm md:text-base px-3 py-2 border-2 uppercase flex items-center gap-2 transition-all cursor-pointer",
                    isActive 
                      ? "bg-primary text-white border-primary shadow-[inset_0_-4px_0_rgba(0,0,0,0.2)]" 
                      : "bg-white text-foreground border-border hover:bg-secondary/10 hover:-translate-y-1 hover:shadow-[4px_4px_0_hsl(var(--border))]"
                  )}
                >
                  {link.icon}
                  {link.label}
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}
