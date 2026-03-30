import fs from "node:fs";

const apiBase = "http://localhost:3000/api";
const filePath = "/Users/garimadixit/Downloads/student.json";

async function main() {
  const raw = fs.readFileSync(filePath, "utf8");
  const records = JSON.parse(raw);

  const existingRes = await fetch(`${apiBase}/students`);
  if (!existingRes.ok) {
    throw new Error(`Failed to fetch existing students: ${existingRes.status}`);
  }

  const existing = await existingRes.json();
  const existingRolls = new Set(existing.map((student) => student.roll_number));

  let inserted = 0;
  let skipped = 0;
  let failed = 0;

  for (const student of records) {
    const payload = {
      roll_number: student.roll_number,
      name: student.name,
      email: student.email,
      department: student.department,
      year_of_study: student.year_of_study,
      phone: student.phone ?? null,
    };

    if (existingRolls.has(payload.roll_number)) {
      skipped += 1;
      continue;
    }

    const response = await fetch(`${apiBase}/students`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (response.ok) {
      inserted += 1;
      existingRolls.add(payload.roll_number);
    } else {
      failed += 1;
      const detail = await response.text();
      console.log(`FAILED ${payload.roll_number}: ${response.status} ${detail}`);
    }
  }

  const finalRes = await fetch(`${apiBase}/students`);
  if (!finalRes.ok) {
    throw new Error(`Failed to fetch final students list: ${finalRes.status}`);
  }
  const finalList = await finalRes.json();

  console.log(
    JSON.stringify(
      {
        sourceRecords: records.length,
        inserted,
        skipped,
        failed,
        finalCount: finalList.length,
      },
      null,
      2,
    ),
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
