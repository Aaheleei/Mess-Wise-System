import { Router, type IRouter } from "express";
import { db, attendanceTable, studentsTable, mealsTable } from "@workspace/db";
import { RecordAttendanceBody } from "@workspace/api-zod";
import { eq, desc } from "drizzle-orm";

const router: IRouter = Router();

router.get("/attendance", async (_req, res) => {
  try {
    const records = await db
      .select({
        attendance_id: attendanceTable.attendance_id,
        student_id: attendanceTable.student_id,
        meal_id: attendanceTable.meal_id,
        attended: attendanceTable.attended,
        recorded_at: attendanceTable.recorded_at,
        student_name: studentsTable.name,
        meal_type: mealsTable.meal_type,
        meal_date: mealsTable.meal_date,
      })
      .from(attendanceTable)
      .leftJoin(studentsTable, eq(attendanceTable.student_id, studentsTable.student_id))
      .leftJoin(mealsTable, eq(attendanceTable.meal_id, mealsTable.meal_id))
      .orderBy(desc(attendanceTable.recorded_at))
      .limit(100);
    res.json(records);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch attendance" });
  }
});

router.post("/attendance", async (req, res) => {
  try {
    const body = RecordAttendanceBody.parse(req.body);
    const [record] = await db.insert(attendanceTable).values(body).returning();
    res.status(201).json(record);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "Failed to record attendance" });
  }
});

export default router;
