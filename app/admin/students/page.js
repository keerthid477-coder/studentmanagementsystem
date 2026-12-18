import Shell, { adminLinks } from "@/components/Shell";
import { Card, Note, Field, Table, Td, inputCls, btnCls, dangerBtnCls } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { createStudent, deleteUser } from "@/app/actions";

export default async function StudentsPage({ searchParams }) {
  const s = await requireRole("ADMIN");
  const students = await prisma.student.findMany({ include: { user: true }, orderBy: { rollNo: "asc" } });
  return (
    <Shell title="Students" user={s} links={adminLinks}>
      <Note error={searchParams.error} />
      <Card title="Add student">
        <form action={createStudent} className="grid gap-4 sm:grid-cols-3">
          <Field label="Full name"><input name="name" required className={inputCls} /></Field>
          <Field label="Email"><input name="email" type="email" required className={inputCls} /></Field>
          <Field label="Password"><input name="password" type="text" required minLength={6} className={inputCls} /></Field>
          <Field label="Roll number"><input name="rollNo" required className={inputCls} /></Field>
          <Field label="Class (e.g. 10-A)"><input name="className" required className={inputCls} /></Field>
          <Field label="Phone"><input name="phone" className={inputCls} /></Field>
          <div className="sm:col-span-3"><button className={btnCls}>Add student</button></div>
        </form>
      </Card>
      <Card title={`All students (${students.length})`}>
        <Table head={["Roll no", "Name", "Email", "Class", "Phone", ""]} empty={students.length ? "" : "No students yet. Add one above."}>
          {students.map((st) => (
            <tr key={st.id}>
              <Td>{st.rollNo}</Td>
              <Td>{st.user.name}</Td>
              <Td>{st.user.email}</Td>
              <Td>{st.className}</Td>
              <Td>{st.phone || "-"}</Td>
              <Td>
                <form action={deleteUser}>
                  <input type="hidden" name="userId" value={st.userId} />
                  <input type="hidden" name="path" value="/admin/students" />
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
