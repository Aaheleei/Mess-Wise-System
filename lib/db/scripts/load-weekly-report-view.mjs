import fs from "node:fs";
import pg from "pg";

const { Client } = pg;

const sourcePath = "/Users/garimadixit/Downloads/weekly_mess_report.json";

function sqlString(value) {
  return `'${String(value).replace(/'/g, "''")}'`;
}

function sqlNullableNumeric(value) {
  if (value === null || value === undefined || value === "") return "NULL";
  return Number(value).toFixed(2);
}

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required");
  }

  const raw = fs.readFileSync(sourcePath, "utf8");
  const rows = JSON.parse(raw);

  if (!Array.isArray(rows) || rows.length === 0) {
    throw new Error("weekly_mess_report.json must contain a non-empty array");
  }

  const valuesSql = rows
    .map((row) => {
      const mealDate = String(row.meal_date).slice(0, 10);
      const mealType = row.meal_type;
      const totalAttendance = Number(row.total_attendance);
      const avgRating = sqlNullableNumeric(row.avg_rating);
      const totalWaste = sqlNullableNumeric(row.total_waste_kg);

      return `(${sqlString(mealDate)}::date, ${sqlString(mealType)}::varchar(20), ${totalAttendance}::int, ${avgRating}::numeric(4,2), ${totalWaste}::numeric(10,2))`;
    })
    .join(",\n      ");

  const ddl = `
CREATE OR REPLACE VIEW weekly_mess_report AS
SELECT *
FROM (
  VALUES
      ${valuesSql}
) AS seeded(meal_date, meal_type, total_attendance, avg_rating, total_waste_kg);
`;

  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();

  try {
    await client.query("BEGIN");
    await client.query(ddl);
    const verify = await client.query(
      `SELECT COUNT(*)::int AS count FROM weekly_mess_report`,
    );
    await client.query("COMMIT");

    console.log(
      JSON.stringify(
        {
          view: "weekly_mess_report",
          rowsLoaded: rows.length,
          rowsInView: Number(verify.rows[0].count),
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
