import Shell, { adminLinks } from "@/components/Shell";
import { Card, Field, Table, Td, inputCls, btnCls } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { createFee, markFeePaid } from "@/app/actions";
import { fmtDate, money } from "@/lib/utils";

export default async function FeesPage() {
  const s = await requireRole("ADMIN");
  const [fees, students] = await Promise.all([
    prisma.fee.findMany({ include: { student: { include: { user: true } } }, orderBy: [{ paid: "asc" }, { dueDate: "asc" }] }),
    prisma.student.findMany({ include: { user: true }, orderBy: { rollNo: "asc" } }),
  ]);
  return (
    <Shell title="Fees" user={s} links={adminLinks}>
      <Card title="Create fee">
        <form action={createFee} className="grid gap-4 sm:grid-cols-4">
          <Field label="Student">
            <select name="studentId" required className={inputCls}>
              {students.map((st) => (
                <option key={st.id} value={st.id}>{st.rollNo} - {st.user.name}</option>
              ))}
            </select>
          </Field>
          <Field label="Title"><input name="title" required className={inputCls} placeholder="Term 2 Tuition" /></Field>
          <Field label="Amount (INR)"><input name="amount" type="number" min="1" required className={inputCls} /></Field>
          <Field label="Due date"><input name="dueDate" type="date" required className={inputCls} /></Field>
          <div className="sm:col-span-4"><button className={btnCls}>Create fee</button></div>
        </form>
      </Card>
      <Card title="Fee records">
        <Table head={["Student", "Fee", "Amount", "Due", "Status", ""]} empty={fees.length ? "" : "No fees yet."}>
          {fees.map((f) => (
            <tr key={f.id}>
              <Td>{f.student.user.name}</Td>
              <Td>{f.title}</Td>
              <Td>{money(f.amount)}</Td>
              <Td>{fmtDate(f.dueDate)}</Td>
              <Td>
                <span className={f.paid ? "text-brand-dark" : "text-amber-700"}>{f.paid ? "Paid" : "Pending"}</span>
              </Td>
              <Td>
                {!f.paid && (
                  <form action={markFeePaid}>
                    <input type="hidden" name="id" value={f.id} />
                    <button className="text-sm text-brand-dark hover:underline">Mark paid</button>
                  </form>
                )}
              </Td>
            </tr>
          ))}
        </Table>
      </Card>
    </Shell>
  );
}
