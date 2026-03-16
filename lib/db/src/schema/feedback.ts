import { pgTable, serial, integer, text, date, timestamp, check, unique } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { sql } from "drizzle-orm";
import { studentsTable } from "./students";
import { mealsTable } from "./meals";

export const feedbackTable = pgTable("feedback", {
  feedback_id: serial("feedback_id").primaryKey(),
  student_id: integer("student_id").notNull().references(() => studentsTable.student_id),
  meal_id: integer("meal_id").notNull().references(() => mealsTable.meal_id),
  rating: integer("rating").notNull(),
  comments: text("comments"),
  feedback_date: date("feedback_date").notNull().default(sql`CURRENT_DATE`),
  created_at: timestamp("created_at").defaultNow(),
}, (table) => [
  check("rating_check", sql`${table.rating} BETWEEN 1 AND 5`),
  unique("uq_student_meal_feedback").on(table.student_id, table.meal_id),
]);

export const insertFeedbackSchema = createInsertSchema(feedbackTable).omit({ feedback_id: true, created_at: true });
export type InsertFeedback = z.infer<typeof insertFeedbackSchema>;
export type Feedback = typeof feedbackTable.$inferSelect;
