"use client";

import { useStore } from "@/lib/store";
import { AuthState } from "@/lib/types";

export default function AdminDashboard({ auth }: { auth: AuthState }) {
  const store = useStore();
  const allClasses = store.getClassesByTenant(auth.tenantId).filter((c) => c.status === "active");
  const allStudents = store.getStudentsByTenant(auth.tenantId).filter((s) => s.status === "active");
  const allTeachers = store.getTeachersByTenant(auth.tenantId);
  const today = new Date().toISOString().split("T")[0];

  const todaySessions = store.sessions.filter(
    (s) => s.date === today && allClasses.some((c) => c.id === s.classId)
  );

  const stats = [
    { label: "Active Classes", value: allClasses.length, icon: <IconBook /> },
    { label: "Active Students", value: allStudents.length, icon: <IconUsers /> },
    { label: "Teachers", value: allTeachers.filter((t) => t.active).length, icon: <IconUser /> },
    { label: "Sessions Today", value: todaySessions.length, icon: <IconCalendar /> },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-stone-900 tracking-tight">Dashboard</h1>
        <p className="text-stone-500 text-sm mt-1">
          Today&apos;s overview &middot;{" "}
          {new Date().toLocaleDateString("en-AU", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl border border-stone-200 p-4 hover:border-amber-300 transition-colors">
            <div className="w-9 h-9 rounded-lg bg-amber-50 flex items-center justify-center mb-3">{stat.icon}</div>
            <p className="text-2xl font-bold text-stone-900">{stat.value}</p>
            <p className="text-stone-500 text-xs mt-0.5">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-stone-100">
          <h2 className="font-semibold text-stone-900 text-sm">Today&apos;s Attendance</h2>
        </div>
        {todaySessions.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <p className="text-stone-400 text-sm">No sessions recorded today</p>
            <p className="text-stone-300 text-xs mt-1">Attendance will appear here once teachers start marking</p>
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {todaySessions.map((session) => {
              const cls = allClasses.find((c) => c.id === session.classId);
              const records = store.getRecordsBySession(session.id);
              const counts = {
                present: records.filter((r) => r.status === "present").length,
                absent: records.filter((r) => r.status === "absent").length,
                late: records.filter((r) => r.status === "late").length,
                excused: records.filter((r) => r.status === "excused").length,
              };
              return (
                <div key={session.id} className="px-5 py-3.5 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-stone-900">{cls?.name}</p>
                    <p className="text-xs text-stone-400 mt-0.5">{records.length} students</p>
                  </div>
                  <div className="flex items-center gap-3">
                    {(["present", "absent", "late", "excused"] as const).map((s) => (
                      <span key={s} className={`inline-flex items-center gap-1 text-xs font-medium text-status-${s}`}>
                        <span className={`w-1.5 h-1.5 rounded-full bg-status-${s}`} />
                        {counts[s]}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl border border-stone-200 overflow-hidden mt-6">
        <div className="px-5 py-4 border-b border-stone-100">
          <h2 className="font-semibold text-stone-900 text-sm">All Classes</h2>
        </div>
        <div className="divide-y divide-stone-100">
          {allClasses.map((cls) => {
            const enrolled = store.getStudentsByClass(cls.id);
            return (
              <div key={cls.id} className="px-5 py-3.5 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-stone-900">{cls.name}</p>
                  {cls.description && <p className="text-xs text-stone-400 mt-0.5">{cls.description}</p>}
                </div>
                <div className="text-xs text-stone-500">{enrolled.length} students</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function IconBook() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#b45309" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z"/><path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"/></svg>;
}
function IconUsers() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#b45309" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>;
}
function IconUser() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#b45309" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>;
}
function IconCalendar() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#b45309" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>;
}
