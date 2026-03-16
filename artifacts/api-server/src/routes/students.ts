import { Router, type IRouter } from "express";
import { db, studentsTable } from "@workspace/db";
import { AddStudentBody } from "@workspace/api-zod";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/students", async (_req, res) => {
  try {
    const students = await db.select().from(studentsTable).orderBy(studentsTable.roll_number);
    res.json(students);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch students" });
  }
});

router.post("/students", async (req, res) => {
  try {
    const body = AddStudentBody.parse(req.body);
    const [student] = await db.insert(studentsTable).values(body).returning();
    res.status(201).json(student);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "Failed to add student" });
  }
});

export default router;
