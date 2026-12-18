const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const prisma = new PrismaClient();

async function main() {
  await prisma.fee.deleteMany();
  await prisma.mark.deleteMany();
  await prisma.exam.deleteMany();
  await prisma.attendance.deleteMany();
  await prisma.course.deleteMany();
  await prisma.student.deleteMany();
  await prisma.teacher.deleteMany();
  await prisma.user.deleteMany();

  const hash = (p) => bcrypt.hashSync(p, 10);

  await prisma.user.create({
    data: { name: "Admin", email: "admin@school.com", password: hash("admin123"), role: "ADMIN" },
  });

  const teacherUser = await prisma.user.create({
    data: {
      name: "Meena Raghavan",
      email: "teacher@school.com",
      password: hash("teacher123"),
      role: "TEACHER",
      teacher: { create: { department: "Science" } },
    },
    include: { teacher: true },
  });

  const names = ["Arun Kumar", "Divya S", "Karthik R", "Priya M"];
  const students = [];
  for (let i = 0; i < names.length; i++) {
    const u = await prisma.user.create({
      data: {
        name: names[i],
        email: i === 0 ? "student@school.com" : `student${i + 1}@school.com`,
        password: hash("student123"),
        role: "STUDENT",
        student: { create: { rollNo: `R00${i + 1}`, className: "10-A", phone: `90000000${i}${i}` } },
      },
      include: { student: true },
    });
    students.push(u.student);
  }

  const maths = await prisma.course.create({
    data: { name: "Mathematics", code: "MAT10", className: "10-A", teacherId: teacherUser.teacher.id },
  });
  await prisma.course.create({
    data: { name: "Science", code: "SCI10", className: "10-A", teacherId: teacherUser.teacher.id },
  });

  const today = new Date(new Date().toISOString().slice(0, 10));
  for (const s of students) {
    for (let d = 1; d <= 5; d++) {
      const date = new Date(today);
      date.setUTCDate(date.getUTCDate() - d);
      await prisma.attendance.create({
        data: { studentId: s.id, courseId: maths.id, date, present: Math.random() > 0.2 },
      });
    }
    await prisma.fee.create({
      data: { studentId: s.id, title: "Term 1 Tuition", amount: 15000, dueDate: today, paid: s.id % 2 === 0 },
    });
  }

  const exam = await prisma.exam.create({
    data: { title: "Unit Test 1", courseId: maths.id, date: today, maxMarks: 50 },
  });
  for (const s of students) {
    await prisma.mark.create({
      data: { examId: exam.id, studentId: s.id, score: 20 + Math.floor(Math.random() * 30) },
    });
  }

  console.log("Seed done.");
  console.log("Admin:   admin@school.com   / admin123");
  console.log("Teacher: teacher@school.com / teacher123");
  console.log("Student: student@school.com / student123");
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
