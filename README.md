# EduManage - Student Management System

Next.js 14 (App Router) + Node.js + PostgreSQL + Prisma + Tailwind CSS.

Roles: Admin, Teacher, Student (role-based dashboards, protected by middleware).

- Admin: manage students, teachers, courses, fees
- Teacher: mark attendance, create exams, enter marks
- Student: view attendance, results, fees

## Run it

1. Install Node.js 18+ and either Docker or PostgreSQL.
2. Start PostgreSQL (Docker): `docker compose up -d`
   (Without Docker: create a database named `edumanage` and edit DATABASE_URL in `.env`.)
3. `npm install`
4. `npm run setup`   (generates Prisma client, creates tables, adds demo data)
5. `npm run dev`  then open http://localhost:3000

Demo logins:
- admin@school.com / admin123
- teacher@school.com / teacher123
- student@school.com / student123
