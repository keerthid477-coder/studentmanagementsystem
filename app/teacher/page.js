import Shell, { teacherLinks } from "@/components/Shell";
import { Card, Table, Td } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

export default async function TeacherHome() {
  const s = await requireRole("TEACHER");
  const courses = await prisma.course.findMany({ where: { teacher: { userId: s.uid } }, orderBy: { code: "asc" } });
  const counts = await Promise.all(courses.map((c) => prisma.student.count({ where: { className: c.className } })));
  return (
    <Shell title="My courses" user={s} links={teacherLinks}>
      <Card>
        <Table head={["Code", "Course", "Class", "Students"]} empty={courses.length ? "" : "No courses assigned yet. Ask the admin."}>
          {courses.map((c, i) => (
            <tr key={c.id}>
              <Td>{c.code}</Td>
              <Td>{c.name}</Td>
              <Td>{c.className}</Td>
              <Td>{counts[i]}</Td>
            </tr>
          ))}
        </Table>
      </Card>
    </Shell>
  );
}
