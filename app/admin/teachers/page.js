import Shell, { adminLinks } from "@/components/Shell";
import { Card, Note, Field, Table, Td, inputCls, btnCls, dangerBtnCls } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { createTeacher, deleteUser } from "@/app/actions";

export default async function TeachersPage({ searchParams }) {
  const s = await requireRole("ADMIN");
  const teachers = await prisma.teacher.findMany({ include: { user: true, courses: true }, orderBy: { id: "asc" } });
  return (
    <Shell title="Teachers" user={s} links={adminLinks}>
      <Note error={searchParams.error} />
      <Card title="Add teacher">
        <form action={createTeacher} className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name"><input name="name" required className={inputCls} /></Field>
          <Field label="Email"><input name="email" type="email" required className={inputCls} /></Field>
          <Field label="Password"><input name="password" type="text" required minLength={6} className={inputCls} /></Field>
          <Field label="Department"><input name="department" className={inputCls} /></Field>
          <div className="sm:col-span-2"><button className={btnCls}>Add teacher</button></div>
        </form>
      </Card>
      <Card title={`All teachers (${teachers.length})`}>
        <Table head={["Name", "Email", "Department", "Courses", ""]} empty={teachers.length ? "" : "No teachers yet."}>
          {teachers.map((t) => (
            <tr key={t.id}>
              <Td>{t.user.name}</Td>
              <Td>{t.user.email}</Td>
              <Td>{t.department || "-"}</Td>
              <Td>{t.courses.map((c) => c.code).join(", ") || "-"}</Td>
              <Td>
                <form action={deleteUser}>
                  <input type="hidden" name="userId" value={t.userId} />
                  <input type="hidden" name="path" value="/admin/teachers" />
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
