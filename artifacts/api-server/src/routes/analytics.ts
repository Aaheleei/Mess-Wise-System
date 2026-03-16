import { Router, type IRouter } from "express";
import { pool } from "@workspace/db";

const router: IRouter = Router();

// Average feedback rating per meal
router.get("/analytics/meal-ratings", async (_req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        m.meal_id,
        m.meal_type,
        m.meal_date::text,
        ROUND(AVG(f.rating)::numeric, 2) AS avg_rating,
        COUNT(f.feedback_id)::int AS total_feedbacks
      FROM meal m
      LEFT JOIN feedback f ON m.meal_id = f.meal_id
      GROUP BY m.meal_id, m.meal_type, m.meal_date
      ORDER BY m.meal_date DESC, m.meal_type
    `);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch meal ratings" });
  }
});

// Total attendance per meal
router.get("/analytics/attendance-per-meal", async (_req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        m.meal_id,
        m.meal_type,
        m.meal_date::text,
        COUNT(CASE WHEN a.attended = true THEN 1 END)::int AS total_attended,
        COUNT(a.attendance_id)::int AS total_students
      FROM meal m
      LEFT JOIN attendance a ON m.meal_id = a.meal_id
      GROUP BY m.meal_id, m.meal_type, m.meal_date
      ORDER BY m.meal_date DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch attendance per meal" });
  }
});

// Total food waste per day
router.get("/analytics/daily-waste", async (_req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        waste_date::text,
        ROUND(SUM(waste_quantity_kg)::numeric, 2) AS total_waste_kg,
        COUNT(waste_id)::int AS waste_records
      FROM waste_tracking
      GROUP BY waste_date
      ORDER BY waste_date DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch daily waste" });
  }
});

// Top 5 meals by rating
router.get("/analytics/top-meals", async (_req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        m.meal_id,
        m.meal_type,
        m.meal_date::text,
        ROUND(AVG(f.rating)::numeric, 2) AS avg_rating,
        COUNT(f.feedback_id)::int AS total_feedbacks
      FROM meal m
      JOIN feedback f ON m.meal_id = f.meal_id
      GROUP BY m.meal_id, m.meal_type, m.meal_date
      HAVING COUNT(f.feedback_id) > 0
      ORDER BY avg_rating DESC, total_feedbacks DESC
      LIMIT 5
    `);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch top meals" });
  }
});

// Meals with highest wastage
router.get("/analytics/highest-wastage", async (_req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        m.meal_id,
        m.meal_type,
        m.meal_date::text,
        ROUND(SUM(wt.waste_quantity_kg)::numeric, 2) AS total_waste_kg,
        m.prepared_quantity_kg::float AS prepared_quantity_kg,
        ROUND((SUM(wt.waste_quantity_kg) / NULLIF(m.prepared_quantity_kg, 0) * 100)::numeric, 2) AS waste_percentage
      FROM meal m
      JOIN waste_tracking wt ON m.meal_id = wt.meal_id
      GROUP BY m.meal_id, m.meal_type, m.meal_date, m.prepared_quantity_kg
      ORDER BY total_waste_kg DESC
      LIMIT 10
    `);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch highest wastage" });
  }
});

// Weekly report (SQL VIEW)
router.get("/analytics/weekly-report", async (_req, res) => {
  try {
    const result = await pool.query(`SELECT * FROM weekly_mess_report ORDER BY meal_date DESC, meal_type`);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch weekly report" });
  }
});

// Average attendance (stored procedure)
router.get("/analytics/avg-attendance", async (_req, res) => {
  try {
    const result = await pool.query(`SELECT * FROM get_avg_attendance()`);
    const row = result.rows[0] ?? { avg_attendance: 0, total_meals: 0 };
    res.json(row);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch average attendance" });
  }
});

// Waste alerts
router.get("/analytics/waste-alerts", async (_req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        wa.alert_id,
        wa.meal_id,
        m.meal_type,
        m.meal_date::text,
        wa.waste_quantity_kg::float AS waste_quantity_kg,
        wa.threshold_kg::float AS threshold_kg,
        wa.alert_time
      FROM waste_alerts wa
      JOIN meal m ON wa.meal_id = m.meal_id
      ORDER BY wa.alert_time DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch waste alerts" });
  }
});

export default router;
