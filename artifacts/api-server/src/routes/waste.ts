import { Router, type IRouter } from "express";
import { db, wasteTrackingTable, mealsTable, wasteAlertsTable } from "@workspace/db";
import { RecordWasteBody } from "@workspace/api-zod";
import { eq, desc } from "drizzle-orm";

const WASTE_THRESHOLD_KG = 20;

const router: IRouter = Router();

router.get("/waste", async (_req, res) => {
  try {
    const records = await db
      .select({
        waste_id: wasteTrackingTable.waste_id,
        meal_id: wasteTrackingTable.meal_id,
        waste_quantity_kg: wasteTrackingTable.waste_quantity_kg,
        waste_category: wasteTrackingTable.waste_category,
        recorded_by: wasteTrackingTable.recorded_by,
        waste_date: wasteTrackingTable.waste_date,
        created_at: wasteTrackingTable.created_at,
        meal_type: mealsTable.meal_type,
        meal_date: mealsTable.meal_date,
      })
      .from(wasteTrackingTable)
      .leftJoin(mealsTable, eq(wasteTrackingTable.meal_id, mealsTable.meal_id))
      .orderBy(desc(wasteTrackingTable.waste_date))
      .limit(100);
    res.json(records);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch waste records" });
  }
});

router.post("/waste", async (req, res) => {
  try {
    const body = RecordWasteBody.parse(req.body);
    const [record] = await db.insert(wasteTrackingTable).values({
      ...body,
      waste_quantity_kg: String(body.waste_quantity_kg),
    }).returning();

    // Trigger-like logic: if waste exceeds threshold, insert alert
    if (body.waste_quantity_kg > WASTE_THRESHOLD_KG) {
      await db.insert(wasteAlertsTable).values({
        meal_id: body.meal_id,
        waste_quantity_kg: String(body.waste_quantity_kg),
        threshold_kg: String(WASTE_THRESHOLD_KG),
      });
    }

    res.status(201).json(record);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "Failed to record waste" });
  }
});

export default router;
