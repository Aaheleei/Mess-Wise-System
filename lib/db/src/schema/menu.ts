import { pgTable, serial, integer, varchar, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { mealsTable } from "./meals";

export const menuTable = pgTable("menu", {
  menu_id: serial("menu_id").primaryKey(),
  meal_id: integer("meal_id").notNull().references(() => mealsTable.meal_id),
  item_name: varchar("item_name", { length: 100 }).notNull(),
  item_category: varchar("item_category", { length: 50 }).notNull(),
  is_vegetarian: boolean("is_vegetarian").notNull().default(true),
});

export const insertMenuSchema = createInsertSchema(menuTable).omit({ menu_id: true });
export type InsertMenuItem = z.infer<typeof insertMenuSchema>;
export type MenuItem = typeof menuTable.$inferSelect;
