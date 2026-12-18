import Shell, { teacherLinks } from "@/components/Shell";
import { Card, Note, Field, Table, Td, inputCls, btnCls } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { saveAttendance } from "@/app/actions";
import { isoDate } from "@/lib/utils";

export default async function AttendancePage({ searchParams }) {
  const s = await requireRole("TEACHER");
  const courses = await prisma.course.findMany({ where: { teacher: { userId: s.uid } }, orderBy: { code: "asc" } });
  const course = courses.find((c) => String(c.id) === searchParams.course);
  const dateStr = searchParams.date || isoDate(new Date());

  let students = [];
  let existing = {};
  if (course) {
    students = await prisma.student.findMany({
      where: { className: course.className },
      include: { user: true },
      orderBy: { rollNo: "asc" },
    });
    const rows = await prisma.attendance.findMany({ where: { courseId: course.id, date: new Date(dateStr) } });
    existing = Object.fromEntries(rows.map((r) => [r.studentId, r.present]));
  }

  return (
    <Shell title="Attendance" user={s} links={teacherLinks}>
      <Note ok={searchParams.saved && "Attendance saved."} />
      <Card title="Choose course and date">
        <form method="get" className="flex flex-wrap items-end gap-4">
          <Field label="Course">
            <select name="course" defaultValue={course?.id ?? ""} className={inputCls} required>
              <option value="" disabled>Select a course</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>{c.code} - {c.name} ({c.className})</option>
              ))}
            </select>
          </Field>
          <Field label="Date"><input type="date" name="date" defaultValue={dateStr} className={inputCls} required /></Field>
          <button className={btnCls}>Load students</button>
        </form>
      </Card>

      {course && (
        <Card title={`${course.name} - ${dateStr}`}>
          <form action={saveAttendance}>
            <input type="hidden" name="courseId" value={course.id} />
            <input type="hidden" name="date" value={dateStr} />
            <Table head={["Roll no", "Name", "Present"]} empty={students.length ? "" : "No students in this class."}>
              {students.map((st) => (
                <tr key={st.id}>
                  <Td>
                    {st.rollNo}
                    <input type="hidden" name="studentIds" value={st.id} />
                  </Td>
                  <Td>{st.user.name}</Td>
                  <Td>
                    <input type="checkbox" name={`present_${st.id}`} defaultChecked={existing[st.id] ?? true} className="h-4 w-4 accent-teal-700" />
                  </Td>
                </tr>
              ))}
            </Table>
            {students.length > 0 && <button className={btnCls + " mt-4"}>Save attendance</button>}
          </form>
        </Card>
      )}
    </Shell>
  );
}
