import { Router, type IRouter } from "express";
import { db, outfitsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { SaveOutfitBody, AnalyzeOutfitBody } from "@workspace/api-zod";
import { extractDominantColor, analyzeColorHarmony } from "../lib/colorAnalysis.js";

const router: IRouter = Router();

router.get("/outfits", async (_req, res) => {
  try {
    const outfits = await db
      .select()
      .from(outfitsTable)
      .orderBy(outfitsTable.createdAt);
    res.json(
      outfits.map((o) => ({
        id: o.id,
        name: o.name,
        shirtUrl: o.shirtUrl,
        pantsUrl: o.pantsUrl,
        shirtColor: o.shirtColor,
        pantsColor: o.pantsColor,
        matchScore: o.matchScore,
        isMatching: o.isMatching,
        advice: o.advice,
        createdAt: o.createdAt.toISOString(),
      }))
    );
  } catch (err) {
    console.error("getOutfits error:", err);
    res.status(500).json({ error: "Failed to fetch outfits" });
  }
});

router.get("/outfits/random", async (_req, res) => {
  try {
    const outfits = await db.select().from(outfitsTable);
    if (outfits.length === 0) {
      res.status(404).json({ error: "No saved outfits yet! Save some first." });
      return;
    }
    const random = outfits[Math.floor(Math.random() * outfits.length)]!;
    res.json({
      id: random.id,
      name: random.name,
      shirtUrl: random.shirtUrl,
      pantsUrl: random.pantsUrl,
      shirtColor: random.shirtColor,
      pantsColor: random.pantsColor,
      matchScore: random.matchScore,
      isMatching: random.isMatching,
      advice: random.advice,
      createdAt: random.createdAt.toISOString(),
    });
  } catch (err) {
    console.error("getRandomOutfit error:", err);
    res.status(500).json({ error: "Failed to get random outfit" });
  }
});

router.post("/outfits", async (req, res) => {
  const parsed = SaveOutfitBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid outfit data" });
    return;
  }

  try {
    const [saved] = await db
      .insert(outfitsTable)
      .values({
        name: parsed.data.name,
        shirtUrl: parsed.data.shirtUrl,
        pantsUrl: parsed.data.pantsUrl,
        shirtColor: parsed.data.shirtColor,
        pantsColor: parsed.data.pantsColor,
        matchScore: parsed.data.matchScore,
        isMatching: parsed.data.isMatching,
        advice: parsed.data.advice,
        harmonyType: "",
      })
      .returning();

    if (!saved) {
      res.status(500).json({ error: "Failed to save outfit" });
      return;
    }

    res.status(201).json({
      id: saved.id,
      name: saved.name,
      shirtUrl: saved.shirtUrl,
      pantsUrl: saved.pantsUrl,
      shirtColor: saved.shirtColor,
      pantsColor: saved.pantsColor,
      matchScore: saved.matchScore,
      isMatching: saved.isMatching,
      advice: saved.advice,
      createdAt: saved.createdAt.toISOString(),
    });
  } catch (err) {
    console.error("saveOutfit error:", err);
    res.status(500).json({ error: "Failed to save outfit" });
  }
});

router.delete("/outfits/:id", async (req, res) => {
  const id = parseInt(req.params.id ?? "");
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  try {
    const result = await db
      .delete(outfitsTable)
      .where(eq(outfitsTable.id, id))
      .returning();

    if (result.length === 0) {
      res.status(404).json({ error: "Outfit not found" });
      return;
    }

    res.json({ success: true, message: "Outfit deleted!" });
  } catch (err) {
    console.error("deleteOutfit error:", err);
    res.status(500).json({ error: "Failed to delete outfit" });
  }
});

router.post("/analyze", async (req, res) => {
  const parsed = AnalyzeOutfitBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Please provide valid shirtUrl and pantsUrl" });
    return;
  }

  const { shirtUrl, pantsUrl } = parsed.data;

  try {
    const [shirtColor, pantsColor] = await Promise.all([
      extractDominantColor(shirtUrl),
      extractDominantColor(pantsUrl),
    ]);

    const analysis = analyzeColorHarmony(shirtColor, pantsColor);
    res.json(analysis);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to analyze images";
    res.status(400).json({ error: message });
  }
});

export default router;
