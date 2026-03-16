# MessWise – Mess Food Feedback & Waste Tracking System

## Overview

A full-stack DBMS-focused web application for managing college mess operations. Designed to demonstrate database design, SQL queries, views, triggers, and analytics for a DBMS course project.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Frontend**: React + Vite + Tailwind CSS + Recharts
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Structure

```text
messwise/
├── artifacts/
│   ├── api-server/       # Express REST API server
│   │   └── src/routes/   # students, meals, menu, attendance, feedback, waste, analytics
│   └── messwise/         # React + Vite frontend
│       └── src/pages/    # Dashboard, AttendancePage, FeedbackPage, WasteEntryPage, AnalyticsPage
├── lib/
│   ├── api-spec/         # OpenAPI 3.1 spec + Orval codegen config
│   ├── api-client-react/ # Generated React Query hooks
│   ├── api-zod/          # Generated Zod schemas
│   └── db/src/schema/    # Drizzle ORM schemas (6 tables)
└── scripts/
```

## Database Schema (6 tables – 3NF normalized)

- **student** — 30 students (roll_number UNIQUE, email UNIQUE)
- **meal** — meal types: Breakfast/Lunch/Dinner/Snacks, with date and prepared quantity
- **menu** — menu items per meal (FK: meal_id), vegetarian flag
- **attendance** — student × meal attendance (UNIQUE constraint on student+meal)
- **feedback** — student ratings 1–5 per meal (CHECK constraint), comments (UNIQUE on student+meal)
- **waste_tracking** — food waste per meal with category (CHECK constraint)
- **waste_alerts** — auto-populated by SQL TRIGGER when waste > 20 kg

## SQL Database Features

### VIEW
```sql
CREATE VIEW weekly_mess_report AS
  SELECT meal_date, meal_type, COUNT(attended), AVG(rating), SUM(waste_kg)
  FROM meal JOIN attendance JOIN feedback JOIN waste_tracking
  WHERE meal_date >= CURRENT_DATE - 7 days
  GROUP BY meal_date, meal_type;
```

### TRIGGER
```sql
CREATE TRIGGER waste_threshold_alert
AFTER INSERT ON waste_tracking
FOR EACH ROW
EXECUTE FUNCTION check_waste_threshold();
-- Auto-inserts into waste_alerts when waste_quantity_kg > 20
```

### STORED FUNCTION
```sql
CREATE FUNCTION get_avg_attendance()
RETURNS TABLE(avg_attendance NUMERIC, total_meals BIGINT)
-- Calculates average attendance count across all meals
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | /api/students | List all students |
| POST | /api/students | Add a student |
| GET | /api/meals | List all meals |
| POST | /api/meals | Add a meal |
| GET | /api/menu | List menu items |
| POST | /api/menu | Add menu item |
| GET | /api/attendance | Get attendance records |
| POST | /api/attendance | Record attendance |
| GET | /api/feedback | Get feedback |
| POST | /api/feedback | Submit feedback |
| GET | /api/waste | Get waste records |
| POST | /api/waste | Record waste |
| GET | /api/analytics/meal-ratings | Avg rating per meal |
| GET | /api/analytics/attendance-per-meal | Attendance per meal |
| GET | /api/analytics/daily-waste | Waste per day |
| GET | /api/analytics/top-meals | Top 5 meals by rating |
| GET | /api/analytics/highest-wastage | Meals with most waste |
| GET | /api/analytics/weekly-report | Weekly mess report (VIEW) |
| GET | /api/analytics/avg-attendance | Avg attendance (FUNCTION) |
| GET | /api/analytics/waste-alerts | Waste threshold alerts (TRIGGER) |

## Frontend Pages

- **Dashboard** — KPI cards, waste trend chart, recent feedback
- **Attendance** — Record student meal attendance with form
- **Feedback** — Submit star ratings and comments
- **Waste Entry** — Log food waste with category
- **Analytics** — Full admin analytics with charts, tables, alerts

## Sample Dataset

- 30 students across 5 departments
- 10 meals over 7 days
- 20 menu items
- 100 attendance records
- 40 feedback records
- 20 waste tracking records
- 2 waste alerts (auto-created by trigger)

## Development Commands

```bash
# Start all services
pnpm --filter @workspace/api-server run dev
pnpm --filter @workspace/messwise run dev

# Push DB schema changes
pnpm --filter @workspace/db run push

# Regenerate API client
pnpm --filter @workspace/api-spec run codegen
```
