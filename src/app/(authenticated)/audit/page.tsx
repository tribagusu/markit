"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { useAuth } from "@/lib/use-auth";

export default function AuditPage() {
  const auth = useAuth();
  const store = useStore();
  const [filterClass, setFilterClass] = useState<string>("all");

  if (!auth) return null;

  const classes = store.getClassesByTenant(auth.tenantId);

  // Get audit entries for this tenant, sorted newest first
  const entries = store.auditLog
    .filter((e) => e.tenantId === auth.tenantId)
    .sort((a, b) => b.changedAt.localeCompare(a.changedAt));

  // Enrich entries with context
  const enriched = entries.map((entry) => {
    const record = store.attendanceRecords.find((r) => r.id === entry.entityId);
    const session = record ? store.sessions.find((s) => s.id === record.sessionId) : null;
    const cls = session ? classes.find((c) => c.id === session.classId) : null;
    const student = record ? store.students.find((s) => s.id === record.studentId) : null;
    const changedByUser = store.getUserById(entry.changedBy);
    return { ...entry, className: cls?.name, classId: cls?.id, studentName: student ? `${student.firstName} ${student.lastName}` : "Unknown", changedByName: changedByUser?.name || "Unknown" };
  });

  const filtered = filterClass === "all" ? enriched : enriched.filter((e) => e.classId === filterClass);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-stone-900 tracking-tight">Audit Log</h1>
        <p className="text-stone-500 text-sm mt-1">{filtered.length} entries</p>
      </div>

      <div className="flex items-center gap-3 mb-6">
        <select value={filterClass} onChange={(e) => setFilterClass(e.target.value)}
          className="px-3 py-2 bg-white border border-stone-200 rounded-lg text-sm text-stone-900 focus:outline-none focus:border-amber-400">
          <option value="all">All Classes</option>
          {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <p className="text-stone-400 text-sm">No audit entries yet</p>
            <p className="text-stone-300 text-xs mt-1">Changes to attendance records will appear here</p>
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {filtered.map((entry) => (
              <div key={entry.id} className="px-5 py-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-medium text-stone-900">{entry.changedByName}</span>
                    <span className="text-stone-400">changed</span>
                    <span className="font-medium text-stone-700">{entry.studentName}</span>
                    <span className="text-stone-400">from</span>
                    <StatusBadge status={entry.oldValue} />
                    <span className="text-stone-400">to</span>
                    <StatusBadge status={entry.newValue} />
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-1 text-xs text-stone-400">
                  {entry.className && <span>{entry.className}</span>}
                  <span>&middot;</span>
                  <span>{new Date(entry.changedAt).toLocaleString("en-AU", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string | null }) {
  if (!status) return <span className="text-xs px-2 py-0.5 rounded bg-stone-100 text-stone-500">none</span>;
  const colors: Record<string, string> = {
    present: "bg-emerald-100 text-emerald-700",
    absent: "bg-red-100 text-red-700",
    late: "bg-amber-100 text-amber-700",
    excused: "bg-blue-100 text-blue-700",
  };
  return (
    <span className={`text-xs px-2 py-0.5 rounded font-medium ${colors[status] || "bg-stone-100 text-stone-500"}`}>
      {status}
    </span>
  );
}
