import { pgTable, serial, integer, numeric, varchar, date, timestamp, check } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { sql } from "drizzle-orm";
import { mealsTable } from "./meals";

export const wasteTrackingTable = pgTable("waste_tracking", {
  waste_id: serial("waste_id").primaryKey(),
  meal_id: integer("meal_id").notNull().references(() => mealsTable.meal_id),
  waste_quantity_kg: numeric("waste_quantity_kg", { precision: 8, scale: 2 }).notNull(),
  waste_category: varchar("waste_category", { length: 50 }).notNull(),
  recorded_by: varchar("recorded_by", { length: 100 }).notNull(),
  waste_date: date("waste_date").notNull(),
  created_at: timestamp("created_at").defaultNow(),
}, (table) => [
  check("waste_qty_check", sql`${table.waste_quantity_kg} >= 0`),
  check("waste_category_check", sql`${table.waste_category} IN ('Cooked Food', 'Raw Material', 'Serving Waste', 'Other')`),
]);

export const insertWasteSchema = createInsertSchema(wasteTrackingTable).omit({ waste_id: true, created_at: true });
export type InsertWaste = z.infer<typeof insertWasteSchema>;
export type WasteTracking = typeof wasteTrackingTable.$inferSelect;
