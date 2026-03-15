import { Router, type IRouter } from "express";
import { db, wardrobeItemsTable, savedOutfitsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { MatchOutfitBody, SaveOutfitBody, DeleteOutfitParams } from "@workspace/api-zod";
import { matchColors } from "../lib/colorMatcher.js";

const router: IRouter = Router();

function formatItem(item: typeof wardrobeItemsTable.$inferSelect) {
  return {
    id: item.id,
    name: item.name,
    imageUrl: item.imageUrl,
    type: item.type,
    color: item.color,
    createdAt: item.createdAt.toISOString(),
  };
}

function formatOutfit(
  outfit: typeof savedOutfitsTable.$inferSelect,
  topItem: typeof wardrobeItemsTable.$inferSelect,
  bottomItem: typeof wardrobeItemsTable.$inferSelect
) {
  return {
    id: outfit.id,
    name: outfit.name,
    topItem: formatItem(topItem),
    bottomItem: formatItem(bottomItem),
    createdAt: outfit.createdAt.toISOString(),
  };
}

router.post("/match", async (req, res) => {
  const parsed = MatchOutfitBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Please provide topId and bottomId" });
    return;
  }

  const { topId, bottomId } = parsed.data;

  try {
    const [top] = await db.select().from(wardrobeItemsTable).where(eq(wardrobeItemsTable.id, topId));
    const [bottom] = await db.select().from(wardrobeItemsTable).where(eq(wardrobeItemsTable.id, bottomId));

    if (!top || !bottom) {
      res.status(400).json({ error: "One or both items not found in your wardrobe" });
      return;
    }

    if (top.type !== "top") {
      res.status(400).json({ error: "First item must be a top" });
      return;
    }
    if (bottom.type !== "bottom") {
      res.status(400).json({ error: "Second item must be a bottom" });
      return;
    }

    const match = matchColors(top.color, bottom.color);

    res.json({
      isMatching: match.isMatching,
      reason: match.reason,
      harmonyType: match.harmonyType,
      topItem: formatItem(top),
      bottomItem: formatItem(bottom),
    });
  } catch (err) {
    console.error("matchOutfit error:", err);
    res.status(500).json({ error: "Failed to match outfit" });
  }
});

router.get("/outfits", async (_req, res) => {
  try {
    const outfits = await db.select().from(savedOutfitsTable).orderBy(savedOutfitsTable.createdAt);

    const result = await Promise.all(
      outfits.map(async (outfit) => {
        const [top] = await db.select().from(wardrobeItemsTable).where(eq(wardrobeItemsTable.id, outfit.topId));
        const [bottom] = await db.select().from(wardrobeItemsTable).where(eq(wardrobeItemsTable.id, outfit.bottomId));
        if (!top || !bottom) return null;
        return formatOutfit(outfit, top, bottom);
      })
    );

    res.json(result.filter(Boolean));
  } catch (err) {
    console.error("getOutfits error:", err);
    res.status(500).json({ error: "Failed to fetch outfits" });
  }
});

router.post("/outfits", async (req, res) => {
  const parsed = SaveOutfitBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid outfit data" });
    return;
  }

  const { topId, bottomId, name } = parsed.data;

  try {
    const [saved] = await db
      .insert(savedOutfitsTable)
      .values({ topId, bottomId, name })
      .returning();

    if (!saved) {
      res.status(500).json({ error: "Failed to save outfit" });
      return;
    }

    const [top] = await db.select().from(wardrobeItemsTable).where(eq(wardrobeItemsTable.id, topId));
    const [bottom] = await db.select().from(wardrobeItemsTable).where(eq(wardrobeItemsTable.id, bottomId));

    if (!top || !bottom) {
      res.status(500).json({ error: "Could not retrieve outfit items" });
      return;
    }

    res.status(201).json(formatOutfit(saved, top, bottom));
  } catch (err) {
    console.error("saveOutfit error:", err);
    res.status(500).json({ error: "Failed to save outfit" });
  }
});

router.get("/outfits/random", async (_req, res) => {
  try {
    const outfits = await db.select().from(savedOutfitsTable);

    if (outfits.length === 0) {
      res.status(404).json({ error: "No saved outfits yet! Save some matching outfits first." });
      return;
    }

    const random = outfits[Math.floor(Math.random() * outfits.length)]!;
    const [top] = await db.select().from(wardrobeItemsTable).where(eq(wardrobeItemsTable.id, random.topId));
    const [bottom] = await db.select().from(wardrobeItemsTable).where(eq(wardrobeItemsTable.id, random.bottomId));

    if (!top || !bottom) {
      res.status(500).json({ error: "Outfit items not found" });
      return;
    }

    res.json(formatOutfit(random, top, bottom));
  } catch (err) {
    console.error("getRandomOutfit error:", err);
    res.status(500).json({ error: "Failed to get random outfit" });
  }
});

router.delete("/outfits/:id", async (req, res) => {
  const parsed = DeleteOutfitParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  try {
    const result = await db
      .delete(savedOutfitsTable)
      .where(eq(savedOutfitsTable.id, parsed.data.id))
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

export default router;
