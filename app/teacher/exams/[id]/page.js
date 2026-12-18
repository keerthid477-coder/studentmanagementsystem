import { notFound } from "next/navigation";
import Shell, { teacherLinks } from "@/components/Shell";
import { Card, Note, Table, Td, inputCls, btnCls } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { saveMarks } from "@/app/actions";

export default async function EnterMarks({ params, searchParams }) {
  const s = await requireRole("TEACHER");
  const exam = await prisma.exam.findFirst({
    where: { id: Number(params.id), course: { teacher: { userId: s.uid } } },
    include: { course: true, marks: true },
  });
  if (!exam) notFound();
  const students = await prisma.student.findMany({
    where: { className: exam.course.className },
    include: { user: true },
    orderBy: { rollNo: "asc" },
  });
  const scores = Object.fromEntries(exam.marks.map((m) => [m.studentId, m.score]));
  return (
    <Shell title={`${exam.title} - ${exam.course.name}`} user={s} links={teacherLinks}>
      <Note ok={searchParams.saved && "Marks saved."} />
      <Card title={`Enter marks (out of ${exam.maxMarks})`}>
        <form action={saveMarks}>
          <input type="hidden" name="examId" value={exam.id} />
          <Table head={["Roll no", "Name", "Marks"]} empty={students.length ? "" : "No students in this class."}>
            {students.map((st) => (
              <tr key={st.id}>
                <Td>
                  {st.rollNo}
                  <input type="hidden" name="studentIds" value={st.id} />
                </Td>
                <Td>{st.user.name}</Td>
                <Td>
                  <input
                    name={`score_${st.id}`}
                    type="number"
                    min="0"
                    max={exam.maxMarks}
                    step="0.5"
                    defaultValue={scores[st.id] ?? ""}
                    className={inputCls + " !w-28"}
                  />
                </Td>
              </tr>
            ))}
          </Table>
          {students.length > 0 && <button className={btnCls + " mt-4"}>Save marks</button>}
        </form>
      </Card>
    </Shell>
  );
}
