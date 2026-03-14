import { pgTable, serial, text, real, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const outfitsTable = pgTable("outfits", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  shirtUrl: text("shirt_url").notNull(),
  pantsUrl: text("pants_url").notNull(),
  shirtColor: text("shirt_color").notNull(),
  pantsColor: text("pants_color").notNull(),
  matchScore: real("match_score").notNull(),
  isMatching: boolean("is_matching").notNull(),
  advice: text("advice").notNull(),
  harmonyType: text("harmony_type").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertOutfitSchema = createInsertSchema(outfitsTable).omit({ id: true, createdAt: true });
export type InsertOutfit = z.infer<typeof insertOutfitSchema>;
export type Outfit = typeof outfitsTable.$inferSelect;
