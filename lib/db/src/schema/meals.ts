import { pgTable, serial, varchar, date, numeric, timestamp, check } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { sql } from "drizzle-orm";

export const mealsTable = pgTable("meal", {
  meal_id: serial("meal_id").primaryKey(),
  meal_type: varchar("meal_type", { length: 20 }).notNull(),
  meal_date: date("meal_date").notNull(),
  prepared_quantity_kg: numeric("prepared_quantity_kg", { precision: 8, scale: 2 }).notNull(),
  created_at: timestamp("created_at").defaultNow(),
}, (table) => [
  check("meal_type_check", sql`${table.meal_type} IN ('Breakfast', 'Lunch', 'Dinner', 'Snacks')`),
  check("prepared_qty_check", sql`${table.prepared_quantity_kg} > 0`),
]);

export const insertMealSchema = createInsertSchema(mealsTable).omit({ meal_id: true, created_at: true });
export type InsertMeal = z.infer<typeof insertMealSchema>;
export type Meal = typeof mealsTable.$inferSelect;
