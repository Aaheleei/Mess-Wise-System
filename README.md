# 🍽️ MessWise System

MessWise is a full-stack mess management system for tracking attendance, feedback, meals, and food waste in a college cafeteria.

---

## 🚀 Features

* Manage students, meals, menu, attendance, feedback, and waste
* Analytics: attendance trends, meal ratings, weekly reports, waste alerts
* Role-based dashboard (Student & Staff)

---

## 🛠️ Tech Stack

* **Frontend:** React + Vite + Tailwind CSS
* **Backend:** Express (TypeScript)
* **Database:** PostgreSQL (Drizzle ORM)
* **Tools:** pnpm, Zod, Recharts

---

## 🗄️ Database

* Designed using **Relational Model (3NF normalization)**
* Tables: Student, Meal, Menu, Attendance, Feedback, Waste_Tracking
* Uses:

  * Primary & Foreign Keys
  * Joins (INNER, LEFT)
  * Aggregation (SUM, AVG, COUNT)
* Advanced Features:

  * Views (weekly reports)
  * Triggers (waste alerts)
  * Stored Procedures (attendance analytics)

---

## 📁 Structure

* `artifacts/api-server` → Backend API
* `artifacts/messwise` → Frontend
* `lib/db` → Database schema
* `lib/api-*` → API clients & validation

---

## ▶️ Run Project

```bash
pnpm install

# Setup DB
DATABASE_URL='postgresql://postgres:<password>@localhost:5432/messwise' \
pnpm --filter @workspace/db run push

# Start backend
PORT=3000 DATABASE_URL='postgresql://postgres:<password>@localhost:5432/messwise' \
pnpm --filter @workspace/api-server dev

# Start frontend
PORT=5173 BASE_PATH=/ API_PROXY_TARGET='http://localhost:3000' \
pnpm --filter @workspace/messwise dev
```

---

## 🎯 Purpose

To reduce food wastage and improve mess quality using data-driven insights.

---

## 👩‍💻 Author

Garima Dixit
