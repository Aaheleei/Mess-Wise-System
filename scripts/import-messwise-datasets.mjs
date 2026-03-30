import fs from "node:fs";
import pg from "pg";

const { Client } = pg;

const files = {
  students: "/Users/garimadixit/Downloads/student.json",
  meals: "/Users/garimadixit/Downloads/meal.json",
  menu: "/Users/garimadixit/Downloads/menu.json",
  attendance: "/Users/garimadixit/Downloads/attendance.json",
  feedback: "/Users/garimadixit/Downloads/feedback.json",
  wasteTracking: "/Users/garimadixit/Downloads/waste_tracking.json",
  wasteAlerts: "/Users/garimadixit/Downloads/waste_alerts.json",
};

const toDateOnly = (value) => {
  if (!value) return null;
  const text = String(value);
  return text.length >= 10 ? text.slice(0, 10) : text;
};

const toNumString = (value) => Number(value).toFixed(2);

const readJson = (filePath) => JSON.parse(fs.readFileSync(filePath, "utf8"));

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required");
  }

  const data = {
    students: readJson(files.students),
    meals: readJson(files.meals),
    menu: readJson(files.menu),
    attendance: readJson(files.attendance),
    feedback: readJson(files.feedback),
    wasteTracking: readJson(files.wasteTracking),
    wasteAlerts: readJson(files.wasteAlerts),
  };

  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();

  const summary = {
    meals: { inserted: 0, skipped: 0 },
    menu: { inserted: 0, skipped: 0 },
    attendance: { inserted: 0, skipped: 0 },
    feedback: { inserted: 0, skipped: 0 },
    waste_tracking: { inserted: 0, skipped: 0 },
    waste_alerts: { inserted: 0, skipped: 0 },
  };

  try {
    await client.query("BEGIN");

    const studentRows = (
      await client.query("SELECT student_id, roll_number FROM student")
    ).rows;
    const rollToStudentId = new Map(
      studentRows.map((row) => [row.roll_number, Number(row.student_id)]),
    );

    const sourceStudentIdToActual = new Map();
    for (const sourceStudent of data.students) {
      const actualId = rollToStudentId.get(sourceStudent.roll_number);
      if (!actualId) {
        throw new Error(
          `Student not found for roll_number ${sourceStudent.roll_number}. Import students first.`,
        );
      }
      sourceStudentIdToActual.set(Number(sourceStudent.student_id), actualId);
    }

    const mealRows = (
      await client.query(
        "SELECT meal_id, meal_type, meal_date::text AS meal_date FROM meal",
      )
    ).rows;

    const mealKeyToActualId = new Map();
    for (const row of mealRows) {
      const key = `${row.meal_type}|${toDateOnly(row.meal_date)}`;
      if (!mealKeyToActualId.has(key)) {
        mealKeyToActualId.set(key, Number(row.meal_id));
      }
    }

    const sourceMealIdToActual = new Map();
    const orderedMeals = [...data.meals].sort(
      (a, b) => Number(a.meal_id) - Number(b.meal_id),
    );

    for (const meal of orderedMeals) {
      const mealDate = toDateOnly(meal.meal_date);
      const mealKey = `${meal.meal_type}|${mealDate}`;

      if (mealKeyToActualId.has(mealKey)) {
        summary.meals.skipped += 1;
        sourceMealIdToActual.set(Number(meal.meal_id), mealKeyToActualId.get(mealKey));
        continue;
      }

      const insertedMeal = await client.query(
        `
          INSERT INTO meal (meal_type, meal_date, prepared_quantity_kg, created_at)
          VALUES ($1, $2, $3, $4)
          RETURNING meal_id
        `,
        [
          meal.meal_type,
          mealDate,
          toNumString(meal.prepared_quantity_kg),
          meal.created_at ?? null,
        ],
      );

      const actualMealId = Number(insertedMeal.rows[0].meal_id);
      mealKeyToActualId.set(mealKey, actualMealId);
      sourceMealIdToActual.set(Number(meal.meal_id), actualMealId);
      summary.meals.inserted += 1;
    }

    const menuRows = (
      await client.query(
        `SELECT meal_id, item_name, item_category, is_vegetarian FROM menu`,
      )
    ).rows;
    const menuKeys = new Set(
      menuRows.map(
        (row) =>
          `${Number(row.meal_id)}|${row.item_name}|${row.item_category}|${Boolean(row.is_vegetarian)}`,
      ),
    );

    for (const item of data.menu) {
      const mappedMealId = sourceMealIdToActual.get(Number(item.meal_id));
      if (!mappedMealId) {
        throw new Error(`Menu item refers to unknown source meal_id ${item.meal_id}`);
      }

      const key = `${mappedMealId}|${item.item_name}|${item.item_category}|${Boolean(item.is_vegetarian)}`;
      if (menuKeys.has(key)) {
        summary.menu.skipped += 1;
        continue;
      }

      await client.query(
        `
          INSERT INTO menu (meal_id, item_name, item_category, is_vegetarian)
          VALUES ($1, $2, $3, $4)
        `,
        [mappedMealId, item.item_name, item.item_category, Boolean(item.is_vegetarian)],
      );

      menuKeys.add(key);
      summary.menu.inserted += 1;
    }

    const attendanceRows = (
      await client.query(`SELECT student_id, meal_id FROM attendance`)
    ).rows;
    const attendanceKeys = new Set(
      attendanceRows.map((row) => `${Number(row.student_id)}|${Number(row.meal_id)}`),
    );

    for (const record of data.attendance) {
      const mappedMealId = sourceMealIdToActual.get(Number(record.meal_id));
      const mappedStudentId = sourceStudentIdToActual.get(Number(record.student_id));

      if (!mappedMealId || !mappedStudentId) {
        throw new Error(
          `Attendance record refers to missing IDs student_id=${record.student_id}, meal_id=${record.meal_id}`,
        );
      }

      const key = `${mappedStudentId}|${mappedMealId}`;
      if (attendanceKeys.has(key)) {
        summary.attendance.skipped += 1;
        continue;
      }

      await client.query(
        `
          INSERT INTO attendance (student_id, meal_id, attended, recorded_at)
          VALUES ($1, $2, $3, $4)
        `,
        [mappedStudentId, mappedMealId, Boolean(record.attended), record.recorded_at ?? null],
      );

      attendanceKeys.add(key);
      summary.attendance.inserted += 1;
    }

    const feedbackRows = (
      await client.query(`SELECT student_id, meal_id FROM feedback`)
    ).rows;
    const feedbackKeys = new Set(
      feedbackRows.map((row) => `${Number(row.student_id)}|${Number(row.meal_id)}`),
    );

    for (const item of data.feedback) {
      const mappedMealId = sourceMealIdToActual.get(Number(item.meal_id));
      const mappedStudentId = sourceStudentIdToActual.get(Number(item.student_id));

      if (!mappedMealId || !mappedStudentId) {
        throw new Error(
          `Feedback record refers to missing IDs student_id=${item.student_id}, meal_id=${item.meal_id}`,
        );
      }

      const key = `${mappedStudentId}|${mappedMealId}`;
      if (feedbackKeys.has(key)) {
        summary.feedback.skipped += 1;
        continue;
      }

      await client.query(
        `
          INSERT INTO feedback (student_id, meal_id, rating, comments, feedback_date, created_at)
          VALUES ($1, $2, $3, $4, $5, $6)
        `,
        [
          mappedStudentId,
          mappedMealId,
          Number(item.rating),
          item.comments ?? null,
          toDateOnly(item.feedback_date),
          item.created_at ?? null,
        ],
      );

      feedbackKeys.add(key);
      summary.feedback.inserted += 1;
    }

    const wasteRows = (
      await client.query(
        `
          SELECT meal_id, waste_quantity_kg::text AS waste_quantity_kg, waste_category, recorded_by, waste_date::text AS waste_date
          FROM waste_tracking
        `,
      )
    ).rows;
    const wasteKeys = new Set(
      wasteRows.map(
        (row) =>
          `${Number(row.meal_id)}|${toNumString(row.waste_quantity_kg)}|${row.waste_category}|${row.recorded_by}|${toDateOnly(row.waste_date)}`,
      ),
    );

    for (const item of data.wasteTracking) {
      const mappedMealId = sourceMealIdToActual.get(Number(item.meal_id));
      if (!mappedMealId) {
        throw new Error(`Waste record refers to unknown source meal_id ${item.meal_id}`);
      }

      const key = `${mappedMealId}|${toNumString(item.waste_quantity_kg)}|${item.waste_category}|${item.recorded_by}|${toDateOnly(item.waste_date)}`;
      if (wasteKeys.has(key)) {
        summary.waste_tracking.skipped += 1;
        continue;
      }

      await client.query(
        `
          INSERT INTO waste_tracking (meal_id, waste_quantity_kg, waste_category, recorded_by, waste_date, created_at)
          VALUES ($1, $2, $3, $4, $5, $6)
        `,
        [
          mappedMealId,
          toNumString(item.waste_quantity_kg),
          item.waste_category,
          item.recorded_by,
          toDateOnly(item.waste_date),
          item.created_at ?? null,
        ],
      );

      wasteKeys.add(key);
      summary.waste_tracking.inserted += 1;
    }

    const alertRows = (
      await client.query(
        `
          SELECT meal_id, waste_quantity_kg::text AS waste_quantity_kg, threshold_kg::text AS threshold_kg
          FROM waste_alerts
        `,
      )
    ).rows;
    const alertKeys = new Set(
      alertRows.map(
        (row) => `${Number(row.meal_id)}|${toNumString(row.waste_quantity_kg)}|${toNumString(row.threshold_kg)}`,
      ),
    );

    for (const item of data.wasteAlerts) {
      const mappedMealId = sourceMealIdToActual.get(Number(item.meal_id));
      if (!mappedMealId) {
        throw new Error(`Waste alert refers to unknown source meal_id ${item.meal_id}`);
      }

      const key = `${mappedMealId}|${toNumString(item.waste_quantity_kg)}|${toNumString(item.threshold_kg)}`;
      if (alertKeys.has(key)) {
        summary.waste_alerts.skipped += 1;
        continue;
      }

      await client.query(
        `
          INSERT INTO waste_alerts (meal_id, waste_quantity_kg, threshold_kg, alert_time)
          VALUES ($1, $2, $3, $4)
        `,
        [
          mappedMealId,
          toNumString(item.waste_quantity_kg),
          toNumString(item.threshold_kg),
          item.alert_time ?? null,
        ],
      );

      alertKeys.add(key);
      summary.waste_alerts.inserted += 1;
    }

    await client.query("COMMIT");

    const counts = {};
    for (const table of [
      "meal",
      "menu",
      "attendance",
      "feedback",
      "waste_tracking",
      "waste_alerts",
    ]) {
      const result = await client.query(`SELECT COUNT(*)::int AS count FROM ${table}`);
      counts[table] = Number(result.rows[0].count);
    }

    console.log(
      JSON.stringify(
        {
          importedInOrder: [
            "meal",
            "menu",
            "attendance",
            "feedback",
            "waste_tracking",
            "waste_alerts",
          ],
          summary,
          counts,
        },
        null,
        2,
      ),
    );
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
