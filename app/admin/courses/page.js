import Shell, { adminLinks } from "@/components/Shell";
import { Card, Note, Field, Table, Td, inputCls, btnCls, dangerBtnCls } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { createCourse, deleteCourse } from "@/app/actions";

export default async function CoursesPage({ searchParams }) {
  const s = await requireRole("ADMIN");
  const [courses, teachers] = await Promise.all([
    prisma.course.findMany({ include: { teacher: { include: { user: true } } }, orderBy: { code: "asc" } }),
    prisma.teacher.findMany({ include: { user: true } }),
  ]);
  return (
    <Shell title="Courses" user={s} links={adminLinks}>
      <Note error={searchParams.error} />
      <Card title="Add course">
        <form action={createCourse} className="grid gap-4 sm:grid-cols-4">
          <Field label="Course name"><input name="name" required className={inputCls} /></Field>
          <Field label="Code"><input name="code" required className={inputCls} /></Field>
          <Field label="Class (students in this class are enrolled)"><input name="className" required className={inputCls} /></Field>
          <Field label="Teacher">
            <select name="teacherId" className={inputCls} defaultValue="">
              <option value="">Not assigned</option>
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>{t.user.name}</option>
              ))}
            </select>
          </Field>
          <div className="sm:col-span-4"><button className={btnCls}>Add course</button></div>
        </form>
      </Card>
      <Card title={`All courses (${courses.length})`}>
        <Table head={["Code", "Name", "Class", "Teacher", ""]} empty={courses.length ? "" : "No courses yet."}>
          {courses.map((c) => (
            <tr key={c.id}>
              <Td>{c.code}</Td>
              <Td>{c.name}</Td>
              <Td>{c.className}</Td>
              <Td>{c.teacher?.user.name || "-"}</Td>
              <Td>
                <form action={deleteCourse}>
                  <input type="hidden" name="id" value={c.id} />
                  <button className={dangerBtnCls}>Delete</button>
                </form>
              </Td>
            </tr>
          ))}
        </Table>
      </Card>
    </Shell>
  );
}
