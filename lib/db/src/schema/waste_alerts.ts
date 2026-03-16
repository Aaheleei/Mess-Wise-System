import { pgTable, serial, integer, numeric, timestamp } from "drizzle-orm/pg-core";
import { mealsTable } from "./meals";

export const wasteAlertsTable = pgTable("waste_alerts", {
  alert_id: serial("alert_id").primaryKey(),
  meal_id: integer("meal_id").notNull().references(() => mealsTable.meal_id),
  waste_quantity_kg: numeric("waste_quantity_kg", { precision: 8, scale: 2 }).notNull(),
  threshold_kg: numeric("threshold_kg", { precision: 8, scale: 2 }).notNull().default("20"),
  alert_time: timestamp("alert_time").defaultNow(),
});

export type WasteAlert = typeof wasteAlertsTable.$inferSelect;
