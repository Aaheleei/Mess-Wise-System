import { Router, type IRouter } from "express";
import { db, feedbackTable, studentsTable, mealsTable } from "@workspace/db";
import { SubmitFeedbackBody } from "@workspace/api-zod";
import { eq, desc } from "drizzle-orm";
import { sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/feedback", async (_req, res) => {
  try {
    const records = await db
      .select({
        feedback_id: feedbackTable.feedback_id,
        student_id: feedbackTable.student_id,
        meal_id: feedbackTable.meal_id,
        rating: feedbackTable.rating,
        comments: feedbackTable.comments,
        feedback_date: feedbackTable.feedback_date,
        created_at: feedbackTable.created_at,
        student_name: studentsTable.name,
        meal_type: mealsTable.meal_type,
        meal_date: mealsTable.meal_date,
      })
      .from(feedbackTable)
      .leftJoin(studentsTable, eq(feedbackTable.student_id, studentsTable.student_id))
      .leftJoin(mealsTable, eq(feedbackTable.meal_id, mealsTable.meal_id))
      .orderBy(desc(feedbackTable.created_at))
      .limit(100);
    res.json(records);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch feedback" });
  }
});

router.post("/feedback", async (req, res) => {
  try {
    const body = SubmitFeedbackBody.parse(req.body);
    const feedbackDate = body.feedback_date ?? new Date().toISOString().split("T")[0];
    const [record] = await db.insert(feedbackTable).values({
      ...body,
      feedback_date: feedbackDate,
    }).returning();
    res.status(201).json(record);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "Failed to submit feedback" });
  }
});

export default router;
