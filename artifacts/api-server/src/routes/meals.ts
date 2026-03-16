import { Router, type IRouter } from "express";
import { db, mealsTable } from "@workspace/db";
import { AddMealBody } from "@workspace/api-zod";
import { desc } from "drizzle-orm";

const router: IRouter = Router();

router.get("/meals", async (_req, res) => {
  try {
    const meals = await db.select().from(mealsTable).orderBy(desc(mealsTable.meal_date));
    res.json(meals);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch meals" });
  }
});

router.post("/meals", async (req, res) => {
  try {
    const body = AddMealBody.parse(req.body);
    const [meal] = await db.insert(mealsTable).values({
      ...body,
      prepared_quantity_kg: String(body.prepared_quantity_kg),
    }).returning();
    res.status(201).json(meal);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "Failed to add meal" });
  }
});

export default router;
