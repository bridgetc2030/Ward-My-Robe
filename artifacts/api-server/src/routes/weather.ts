import { Router, type IRouter } from "express";
import { db, wardrobeItemsTable, savedOutfitsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { getWeatherSuggestion } from "../lib/colorMatcher.js";

const router: IRouter = Router();

router.get("/weather", async (req, res) => {
  const apiKey = process.env["OPENWEATHER_API_KEY"];

  if (!apiKey) {
    res.status(503).json({ error: "Weather service not configured. Please add your OpenWeather API key." });
    return;
  }

  const { city, lat, lon } = req.query as Record<string, string | undefined>;

  let url: string;
  if (city) {
    url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=imperial&appid=${apiKey}`;
  } else if (lat && lon) {
    url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=imperial&appid=${apiKey}`;
  } else {
    res.status(400).json({ error: "Please provide a city name or coordinates (lat & lon)" });
    return;
  }

  try {
    const response = await fetch(url);
    if (!response.ok) {
      const body = (await response.json()) as { message?: string };
      res.status(400).json({ error: body.message || "City not found. Please try a different city name." });
      return;
    }

    const data = (await response.json()) as {
      main: { temp: number };
      weather: { description: string }[];
      name: string;
      sys: { country: string };
    };

    const tempF = data.main.temp;
    const tempC = Math.round(((tempF - 32) * 5) / 9);
    const condition = data.weather[0]?.description ?? "unknown";
    const cityName = `${data.name}, ${data.sys.country}`;

    const { category, suggestion, suggestedColors } = getWeatherSuggestion(tempF);

    // Try to find a saved outfit that matches the weather suggestion
    let suggestedOutfit = null;
    try {
      const outfits = await db.select().from(savedOutfitsTable);
      if (outfits.length > 0) {
        // Shuffle and pick the first outfit whose colors match suggested colors
        const shuffled = outfits.sort(() => Math.random() - 0.5);
        for (const outfit of shuffled) {
          const [top] = await db.select().from(wardrobeItemsTable).where(eq(wardrobeItemsTable.id, outfit.topId));
          const [bottom] = await db.select().from(wardrobeItemsTable).where(eq(wardrobeItemsTable.id, outfit.bottomId));
          if (top && bottom) {
            const topMatches = suggestedColors.some((c) => top.color.toLowerCase().includes(c) || c.includes(top.color.toLowerCase()));
            const bottomMatches = suggestedColors.some((c) => bottom.color.toLowerCase().includes(c) || c.includes(bottom.color.toLowerCase()));
            if (topMatches || bottomMatches) {
              suggestedOutfit = {
                id: outfit.id,
                name: outfit.name,
                topItem: { id: top.id, name: top.name, imageUrl: top.imageUrl, type: top.type, color: top.color, createdAt: top.createdAt.toISOString() },
                bottomItem: { id: bottom.id, name: bottom.name, imageUrl: bottom.imageUrl, type: bottom.type, color: bottom.color, createdAt: bottom.createdAt.toISOString() },
                createdAt: outfit.createdAt.toISOString(),
              };
              break;
            }
          }
        }
        // Fallback: just pick a random saved outfit
        if (!suggestedOutfit) {
          const outfit = shuffled[0]!;
          const [top] = await db.select().from(wardrobeItemsTable).where(eq(wardrobeItemsTable.id, outfit.topId));
          const [bottom] = await db.select().from(wardrobeItemsTable).where(eq(wardrobeItemsTable.id, outfit.bottomId));
          if (top && bottom) {
            suggestedOutfit = {
              id: outfit.id,
              name: outfit.name,
              topItem: { id: top.id, name: top.name, imageUrl: top.imageUrl, type: top.type, color: top.color, createdAt: top.createdAt.toISOString() },
              bottomItem: { id: bottom.id, name: bottom.name, imageUrl: bottom.imageUrl, type: bottom.type, color: bottom.color, createdAt: bottom.createdAt.toISOString() },
              createdAt: outfit.createdAt.toISOString(),
            };
          }
        }
      }
    } catch (_) {
      // Non-fatal — outfit suggestion is optional
    }

    res.json({
      temperature: tempC,
      temperatureF: Math.round(tempF),
      condition,
      city: cityName,
      suggestion,
      suggestedColors,
      category,
      suggestedOutfit,
    });
  } catch (err) {
    console.error("getWeather error:", err);
    res.status(503).json({ error: "Could not reach weather service. Please try again." });
  }
});

export default router;
