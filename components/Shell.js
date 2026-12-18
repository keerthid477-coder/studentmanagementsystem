import Link from "next/link";
import { logout } from "@/app/actions";

export default function Shell({ title, user, links, children }) {
  return (
    <div className="flex min-h-screen">
      <aside className="flex w-56 shrink-0 flex-col bg-ink p-5 text-stone-100">
        <p className="text-lg font-semibold">EduManage</p>
        <p className="mb-6 mt-1 text-xs text-stone-400">{user.name} ({user.role.toLowerCase()})</p>
        <nav className="flex-1 space-y-1">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="block rounded px-3 py-2 text-sm hover:bg-white/10">
              {l.label}
            </Link>
          ))}
        </nav>
        <form action={logout}>
          <button className="w-full rounded border border-stone-600 px-3 py-2 text-sm hover:bg-white/10">Log out</button>
        </form>
      </aside>
      <main className="min-w-0 flex-1 p-8">
        <h2 className="mb-6 text-2xl font-semibold">{title}</h2>
        {children}
      </main>
    </div>
  );
}

export const adminLinks = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/students", label: "Students" },
  { href: "/admin/teachers", label: "Teachers" },
  { href: "/admin/courses", label: "Courses" },
  { href: "/admin/fees", label: "Fees" },
];
export const teacherLinks = [
  { href: "/teacher", label: "My courses" },
  { href: "/teacher/attendance", label: "Attendance" },
  { href: "/teacher/exams", label: "Exams & marks" },
];
export const studentLinks = [{ href: "/student", label: "My dashboard" }];
