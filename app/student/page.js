import Shell, { studentLinks } from "@/components/Shell";
import { Card, Table, Td } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { fmtDate, money } from "@/lib/utils";

export default async function StudentHome() {
  const s = await requireRole("STUDENT");
  const student = await prisma.student.findUnique({ where: { userId: s.uid } });
  if (!student) return <p className="p-8">Student profile not found.</p>;

  const [courses, attendance, marks, fees] = await Promise.all([
    prisma.course.findMany({ where: { className: student.className }, include: { teacher: { include: { user: true } } } }),
    prisma.attendance.findMany({ where: { studentId: student.id } }),
    prisma.mark.findMany({
      where: { studentId: student.id },
      include: { exam: { include: { course: true } } },
      orderBy: { exam: { date: "desc" } },
    }),
    prisma.fee.findMany({ where: { studentId: student.id }, orderBy: { dueDate: "asc" } }),
  ]);

  const pct = (list) => (list.length ? Math.round((list.filter((a) => a.present).length / list.length) * 100) : null);
  const dueTotal = fees.filter((f) => !f.paid).reduce((sum, f) => sum + f.amount, 0);

  return (
    <Shell title={`Welcome, ${s.name}`} user={s} links={studentLinks}>
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <Card className="!mb-0">
          <p className="text-sm text-stone-600">Roll no / Class</p>
          <p className="mt-1 text-2xl font-semibold">{student.rollNo} / {student.className}</p>
        </Card>
        <Card className="!mb-0">
          <p className="text-sm text-stone-600">Overall attendance</p>
          <p className="mt-1 text-2xl font-semibold">{pct(attendance) === null ? "No data" : pct(attendance) + "%"}</p>
        </Card>
        <Card className="!mb-0">
          <p className="text-sm text-stone-600">Fees due</p>
          <p className="mt-1 text-2xl font-semibold">{money(dueTotal)}</p>
        </Card>
      </div>

      <Card title="Courses and attendance">
        <Table head={["Course", "Teacher", "Classes held", "Attendance"]} empty={courses.length ? "" : "No courses for your class yet."}>
          {courses.map((c) => {
            const rows = attendance.filter((a) => a.courseId === c.id);
            return (
              <tr key={c.id}>
                <Td>{c.name} ({c.code})</Td>
                <Td>{c.teacher?.user.name || "-"}</Td>
                <Td>{rows.length}</Td>
                <Td>{pct(rows) === null ? "-" : pct(rows) + "%"}</Td>
              </tr>
            );
          })}
        </Table>
      </Card>

      <Card title="Exam results">
        <Table head={["Exam", "Course", "Date", "Score"]} empty={marks.length ? "" : "No results published yet."}>
          {marks.map((m) => (
            <tr key={m.id}>
              <Td>{m.exam.title}</Td>
              <Td>{m.exam.course.name}</Td>
              <Td>{fmtDate(m.exam.date)}</Td>
              <Td>{m.score} / {m.exam.maxMarks}</Td>
            </tr>
          ))}
        </Table>
      </Card>

      <Card title="Fees">
        <Table head={["Fee", "Amount", "Due", "Status"]} empty={fees.length ? "" : "No fees recorded."}>
          {fees.map((f) => (
            <tr key={f.id}>
              <Td>{f.title}</Td>
              <Td>{money(f.amount)}</Td>
              <Td>{fmtDate(f.dueDate)}</Td>
              <Td><span className={f.paid ? "text-brand-dark" : "text-amber-700"}>{f.paid ? "Paid" : "Pending"}</span></Td>
            </tr>
          ))}
        </Table>
      </Card>
    </Shell>
  );
}
