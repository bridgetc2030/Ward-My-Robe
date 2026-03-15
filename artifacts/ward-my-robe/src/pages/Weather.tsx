import { useState } from "react";
import { Layout } from "@/components/Layout";
import { PixelCard } from "@/components/PixelCard";
import { PixelInput } from "@/components/PixelInput";
import { PixelButton } from "@/components/PixelButton";
import { ColorSwatch } from "@/components/ColorSwatch";
import { useGetWeather } from "@workspace/api-client-react";
import { CloudRain, MapPin, Search, ThermometerSun, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Weather() {
  const [city, setCity] = useState("");
  const [coords, setCoords] = useState<{lat: number, lon: number} | null>(null);

  const { data: weather, isFetching, error, refetch } = useGetWeather(
    { city: city || undefined, lat: coords?.lat, lon: coords?.lon },
    { query: { enabled: false, retry: false } }
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!city) return;
    setCoords(null);
    setTimeout(() => refetch(), 0);
  };

  const handleLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }
    navigator.geolocation.getCurrentPosition((position) => {
      setCity("");
      setCoords({
        lat: position.coords.latitude,
        lon: position.coords.longitude
      });
      setTimeout(() => refetch(), 0);
    }, () => {
      alert("Unable to retrieve your location");
    });
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto">
        <h2 className="text-4xl font-pixel text-primary neon-text-primary uppercase tracking-widest text-center mb-10 flex justify-center items-center gap-4">
          <CloudRain className="w-10 h-10" /> WEATHER LOOKS
        </h2>

        <PixelCard className="mb-10 bg-white/80 backdrop-blur">
          <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <PixelInput 
                placeholder="Enter city name..."
                value={city}
                onChange={e => setCity(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <PixelButton type="submit" variant="primary" disabled={isFetching}>
                <Search className="w-5 h-5 mr-2" /> GET WEATHER
              </PixelButton>
              <PixelButton type="button" variant="accent" onClick={handleLocation} disabled={isFetching} title="Use My Location">
                <MapPin className="w-5 h-5" />
              </PixelButton>
            </div>
          </form>
        </PixelCard>

        {error && (
          <PixelCard variant="destructive" className="mb-8">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-6 h-6" />
              <p className="font-pixel text-lg">
                {(error as any)?.response?.data?.error || "Failed to fetch weather data. Check configuration."}
              </p>
            </div>
          </PixelCard>
        )}

        <AnimatePresence mode="wait">
          {weather && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col gap-8"
            >
              {/* Weather Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <PixelCard variant="primary" className="flex flex-col items-center justify-center text-center py-10">
                  <ThermometerSun className="w-16 h-16 mb-4 text-primary" />
                  <h3 className="text-6xl font-pixel text-primary">{weather.temperatureF}°F</h3>
                  <p className="font-sans text-xl text-muted-foreground mt-2">{weather.temperature}°C</p>
                  <p className="font-pixel text-2xl uppercase mt-4">{weather.city}</p>
                  <p className="font-sans text-lg capitalize">{weather.condition}</p>
                </PixelCard>

                <PixelCard variant="secondary" className="flex flex-col gap-6">
                  <div>
                    <span className="inline-block bg-secondary text-white font-pixel px-3 py-1 border-2 border-border mb-4">
                      {weather.category.toUpperCase()} WEATHER
                    </span>
                    <h4 className="font-pixel text-2xl text-foreground mb-2">Style AI says:</h4>
                    <p className="font-sans text-lg leading-relaxed">
                      "{weather.suggestion}"
                    </p>
                  </div>
                  
                  <div>
                    <h4 className="font-pixel text-lg text-muted-foreground mb-3">Color Palette:</h4>
                    <div className="flex flex-wrap gap-3">
                      {weather.suggestedColors.map(c => (
                        <div key={c} className="flex flex-col items-center gap-1">
                          <ColorSwatch color={c} size="lg" />
                          <span className="text-xs font-pixel capitalize">{c}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </PixelCard>
              </div>

              {/* Match from Wardrobe */}
              {weather.suggestedOutfit && (
                <PixelCard variant="accent" className="border-8">
                  <h3 className="text-2xl font-pixel text-center mb-6 neon-text-accent text-accent">TODAY'S PICK FROM WARDROBE</h3>
                  
                  <div className="bg-white border-4 border-border p-6 flex flex-col md:flex-row items-center gap-6">
                    <div className="flex-1 grid grid-cols-2 gap-4 w-full">
                      <div className="aspect-square bg-gray-100 border-4 border-border p-2">
                        <img src={weather.suggestedOutfit.topItem.imageUrl} className="w-full h-full object-cover" alt="Top" />
                      </div>
                      <div className="aspect-square bg-gray-100 border-4 border-border p-2">
                        <img src={weather.suggestedOutfit.bottomItem.imageUrl} className="w-full h-full object-cover" alt="Bottom" />
                      </div>
                    </div>
                    <div className="flex-1 text-center md:text-left">
                      <h4 className="text-3xl font-pixel text-primary mb-2">{weather.suggestedOutfit.name}</h4>
                      <p className="font-sans text-muted-foreground mb-4">Perfect match for today's weather palette!</p>
                      <PixelButton variant="primary">WEAR THIS</PixelButton>
                    </div>
                  </div>
                </PixelCard>
              )}
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </Layout>
  );
}
