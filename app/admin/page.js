import Shell, { adminLinks } from "@/components/Shell";
import { Card } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { money } from "@/lib/utils";

export default async function AdminHome() {
  const s = await requireRole("ADMIN");
  const [students, teachers, courses, pending] = await Promise.all([
    prisma.student.count(),
    prisma.teacher.count(),
    prisma.course.count(),
    prisma.fee.aggregate({ where: { paid: false }, _sum: { amount: true } }),
  ]);
  const stats = [
    ["Students", students],
    ["Teachers", teachers],
    ["Courses", courses],
    ["Fees pending", money(pending._sum.amount || 0)],
  ];
  return (
    <Shell title="Overview" user={s} links={adminLinks}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(([label, value]) => (
          <Card key={label} className="!mb-0">
            <p className="text-sm text-stone-600">{label}</p>
            <p className="mt-1 text-3xl font-semibold">{value}</p>
          </Card>
        ))}
      </div>
    </Shell>
  );
}
