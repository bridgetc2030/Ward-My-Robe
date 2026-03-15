import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { wardrobeItemsTable } from "./wardrobeItems";

export const savedOutfitsTable = pgTable("saved_outfits", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  topId: integer("top_id").notNull().references(() => wardrobeItemsTable.id, { onDelete: "cascade" }),
  bottomId: integer("bottom_id").notNull().references(() => wardrobeItemsTable.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertSavedOutfitSchema = createInsertSchema(savedOutfitsTable).omit({ id: true, createdAt: true });
export type InsertSavedOutfit = z.infer<typeof insertSavedOutfitSchema>;
export type SavedOutfit = typeof savedOutfitsTable.$inferSelect;
