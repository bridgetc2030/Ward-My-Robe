import { Router, type IRouter } from "express";
import { db, wardrobeItemsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { AddWardrobeItemBody, DeleteWardrobeItemParams, GetWardrobeItemsQueryParams } from "@workspace/api-zod";
import { extractDominantColor, hexToColorName } from "../lib/colorAnalysis.js";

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

router.get("/wardrobe", async (req, res) => {
  try {
    const parsed = GetWardrobeItemsQueryParams.safeParse(req.query);
    const typeFilter = parsed.success ? parsed.data.type : undefined;

    const items = await db.select().from(wardrobeItemsTable).orderBy(wardrobeItemsTable.createdAt);
    const filtered = typeFilter ? items.filter((i) => i.type === typeFilter) : items;
    res.json(filtered.map(formatItem));
  } catch (err) {
    console.error("getWardrobeItems error:", err);
    res.status(500).json({ error: "Failed to fetch wardrobe items" });
  }
});

router.post("/wardrobe", async (req, res) => {
  const parsed = AddWardrobeItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid item data. Please provide imageUrl, type (top/bottom), and name." });
    return;
  }

  const { imageUrl, type, name } = parsed.data;

  let color: string;
  try {
    const hex = await extractDominantColor(imageUrl);
    color = hexToColorName(hex).toLowerCase();
  } catch {
    res.status(400).json({ error: "Could not load the image. Please check the URL is a valid, publicly accessible image." });
    return;
  }

  try {
    const [item] = await db
      .insert(wardrobeItemsTable)
      .values({ imageUrl, type, color, name })
      .returning();

    if (!item) {
      res.status(500).json({ error: "Failed to add item" });
      return;
    }

    res.status(201).json(formatItem(item));
  } catch (err) {
    console.error("addWardrobeItem error:", err);
    res.status(500).json({ error: "Failed to add item" });
  }
});

router.delete("/wardrobe/:id", async (req, res) => {
  const parsed = DeleteWardrobeItemParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  try {
    const result = await db
      .delete(wardrobeItemsTable)
      .where(eq(wardrobeItemsTable.id, parsed.data.id))
      .returning();

    if (result.length === 0) {
      res.status(404).json({ error: "Item not found" });
      return;
    }

    res.json({ success: true, message: "Item removed from wardrobe!" });
  } catch (err) {
    console.error("deleteWardrobeItem error:", err);
    res.status(500).json({ error: "Failed to delete item" });
  }
});

export default router;
