import { pgTable, serial, integer, boolean, timestamp, unique } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { studentsTable } from "./students";
import { mealsTable } from "./meals";

export const attendanceTable = pgTable("attendance", {
  attendance_id: serial("attendance_id").primaryKey(),
  student_id: integer("student_id").notNull().references(() => studentsTable.student_id),
  meal_id: integer("meal_id").notNull().references(() => mealsTable.meal_id),
  attended: boolean("attended").notNull().default(false),
  recorded_at: timestamp("recorded_at").defaultNow(),
}, (table) => [
  unique("uq_student_meal").on(table.student_id, table.meal_id),
]);

export const insertAttendanceSchema = createInsertSchema(attendanceTable).omit({ attendance_id: true, recorded_at: true });
export type InsertAttendance = z.infer<typeof insertAttendanceSchema>;
export type Attendance = typeof attendanceTable.$inferSelect;
