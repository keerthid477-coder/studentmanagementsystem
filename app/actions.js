"use server";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

const str = (fd, k) => String(fd.get(k) || "").trim();
const num = (fd, k) => Number(fd.get(k));
const back = (path, msg) => redirect(`${path}?error=${encodeURIComponent(msg)}`);

export async function logout() {
  cookies().delete("session");
  redirect("/login");
}

/* ---------------- ADMIN ---------------- */

export async function createStudent(fd) {
  await requireRole("ADMIN");
  try {
    await prisma.user.create({
      data: {
        name: str(fd, "name"),
        email: str(fd, "email").toLowerCase(),
        password: await bcrypt.hash(str(fd, "password"), 10),
        role: "STUDENT",
        student: { create: { rollNo: str(fd, "rollNo"), className: str(fd, "className"), phone: str(fd, "phone") || null } },
      },
    });
  } catch {
    back("/admin/students", "Email or roll number already exists");
  }
  revalidatePath("/admin/students");
}

export async function createTeacher(fd) {
  await requireRole("ADMIN");
  try {
    await prisma.user.create({
      data: {
        name: str(fd, "name"),
        email: str(fd, "email").toLowerCase(),
        password: await bcrypt.hash(str(fd, "password"), 10),
        role: "TEACHER",
        teacher: { create: { department: str(fd, "department") || null } },
      },
    });
  } catch {
    back("/admin/teachers", "Email already exists");
  }
  revalidatePath("/admin/teachers");
}

export async function deleteUser(fd) {
  await requireRole("ADMIN");
  const path = str(fd, "path");
  await prisma.user.delete({ where: { id: num(fd, "userId") } });
  revalidatePath(path);
}

export async function createCourse(fd) {
  await requireRole("ADMIN");
  const teacherId = str(fd, "teacherId");
  try {
    await prisma.course.create({
      data: {
        name: str(fd, "name"),
        code: str(fd, "code").toUpperCase(),
        className: str(fd, "className"),
        teacherId: teacherId ? Number(teacherId) : null,
      },
    });
  } catch {
    back("/admin/courses", "Course code already exists");
  }
  revalidatePath("/admin/courses");
}

export async function deleteCourse(fd) {
  await requireRole("ADMIN");
  await prisma.course.delete({ where: { id: num(fd, "id") } });
  revalidatePath("/admin/courses");
}

export async function createFee(fd) {
  await requireRole("ADMIN");
  await prisma.fee.create({
    data: {
      studentId: num(fd, "studentId"),
      title: str(fd, "title"),
      amount: num(fd, "amount"),
      dueDate: new Date(str(fd, "dueDate")),
    },
  });
  revalidatePath("/admin/fees");
}

export async function markFeePaid(fd) {
  await requireRole("ADMIN");
  await prisma.fee.update({ where: { id: num(fd, "id") }, data: { paid: true, paidAt: new Date() } });
  revalidatePath("/admin/fees");
}

/* ---------------- TEACHER ---------------- */

async function ownCourse(session, courseId) {
  return prisma.course.findFirst({ where: { id: courseId, teacher: { userId: session.uid } } });
}

export async function saveAttendance(fd) {
  const s = await requireRole("TEACHER");
  const courseId = num(fd, "courseId");
  const dateStr = str(fd, "date");
  if (!(await ownCourse(s, courseId))) redirect("/teacher");
  const date = new Date(dateStr);
  for (const sid of fd.getAll("studentIds").map(Number)) {
    const present = fd.get("present_" + sid) === "on";
    await prisma.attendance.upsert({
      where: { studentId_courseId_date: { studentId: sid, courseId, date } },
      update: { present },
      create: { studentId: sid, courseId, date, present },
    });
  }
  redirect(`/teacher/attendance?course=${courseId}&date=${dateStr}&saved=1`);
}

export async function createExam(fd) {
  const s = await requireRole("TEACHER");
  const courseId = num(fd, "courseId");
  if (!(await ownCourse(s, courseId))) redirect("/teacher");
  await prisma.exam.create({
    data: { title: str(fd, "title"), courseId, date: new Date(str(fd, "date")), maxMarks: num(fd, "maxMarks") || 100 },
  });
  revalidatePath("/teacher/exams");
}

export async function saveMarks(fd) {
  const s = await requireRole("TEACHER");
  const examId = num(fd, "examId");
  const exam = await prisma.exam.findUnique({ where: { id: examId } });
  if (!exam || !(await ownCourse(s, exam.courseId))) redirect("/teacher");
  for (const sid of fd.getAll("studentIds").map(Number)) {
    const raw = str(fd, "score_" + sid);
    if (raw === "") continue;
    const score = Math.min(Number(raw), exam.maxMarks);
    await prisma.mark.upsert({
      where: { examId_studentId: { examId, studentId: sid } },
      update: { score },
      create: { examId, studentId: sid, score },
    });
  }
  redirect(`/teacher/exams/${examId}?saved=1`);
}
