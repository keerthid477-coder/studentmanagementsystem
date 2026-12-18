import Link from "next/link";
import Shell, { teacherLinks } from "@/components/Shell";
import { Card, Field, Table, Td, inputCls, btnCls } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { createExam } from "@/app/actions";
import { fmtDate, isoDate } from "@/lib/utils";

export default async function ExamsPage() {
  const s = await requireRole("TEACHER");
  const courses = await prisma.course.findMany({ where: { teacher: { userId: s.uid } } });
  const exams = await prisma.exam.findMany({
    where: { courseId: { in: courses.map((c) => c.id) } },
    include: { course: true, _count: { select: { marks: true } } },
    orderBy: { date: "desc" },
  });
  return (
    <Shell title="Exams & marks" user={s} links={teacherLinks}>
      <Card title="Create exam">
        <form action={createExam} className="grid gap-4 sm:grid-cols-4">
          <Field label="Course">
            <select name="courseId" required className={inputCls}>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>{c.code} - {c.name}</option>
              ))}
            </select>
          </Field>
          <Field label="Exam title"><input name="title" required className={inputCls} placeholder="Mid-term" /></Field>
          <Field label="Date"><input name="date" type="date" required defaultValue={isoDate(new Date())} className={inputCls} /></Field>
          <Field label="Max marks"><input name="maxMarks" type="number" min="1" defaultValue={100} className={inputCls} /></Field>
          <div className="sm:col-span-4"><button className={btnCls}>Create exam</button></div>
        </form>
      </Card>
      <Card title="Your exams">
        <Table head={["Exam", "Course", "Date", "Max", "Marks entered", ""]} empty={exams.length ? "" : "No exams yet."}>
          {exams.map((e) => (
            <tr key={e.id}>
              <Td>{e.title}</Td>
              <Td>{e.course.code}</Td>
              <Td>{fmtDate(e.date)}</Td>
              <Td>{e.maxMarks}</Td>
              <Td>{e._count.marks}</Td>
              <Td><Link href={`/teacher/exams/${e.id}`} className="text-brand-dark hover:underline">Enter marks</Link></Td>
            </tr>
          ))}
        </Table>
      </Card>
    </Shell>
  );
}
