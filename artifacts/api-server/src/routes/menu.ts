import { Router, type IRouter } from "express";
import { db, menuTable, mealsTable } from "@workspace/db";
import { AddMenuItemBody } from "@workspace/api-zod";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/menu", async (_req, res) => {
  try {
    const items = await db
      .select({
        menu_id: menuTable.menu_id,
        meal_id: menuTable.meal_id,
        item_name: menuTable.item_name,
        item_category: menuTable.item_category,
        is_vegetarian: menuTable.is_vegetarian,
        meal_type: mealsTable.meal_type,
        meal_date: mealsTable.meal_date,
      })
      .from(menuTable)
      .leftJoin(mealsTable, eq(menuTable.meal_id, mealsTable.meal_id));
    res.json(items);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch menu" });
  }
});

router.post("/menu", async (req, res) => {
  try {
    const body = AddMenuItemBody.parse(req.body);
    const [item] = await db.insert(menuTable).values(body).returning();
    res.status(201).json(item);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "Failed to add menu item" });
  }
});

export default router;
