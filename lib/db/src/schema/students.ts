import { pgTable, serial, varchar, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const studentsTable = pgTable("student", {
  student_id: serial("student_id").primaryKey(),
  roll_number: varchar("roll_number", { length: 20 }).notNull().unique(),
  name: varchar("name", { length: 100 }).notNull(),
  email: varchar("email", { length: 150 }).notNull().unique(),
  department: varchar("department", { length: 100 }).notNull(),
  year_of_study: integer("year_of_study").notNull(),
  phone: varchar("phone", { length: 15 }),
  created_at: timestamp("created_at").defaultNow(),
});

export const insertStudentSchema = createInsertSchema(studentsTable).omit({ student_id: true, created_at: true });
export type InsertStudent = z.infer<typeof insertStudentSchema>;
export type Student = typeof studentsTable.$inferSelect;
