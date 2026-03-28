"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useStore } from "@/lib/store";
import { useAuth } from "@/lib/use-auth";
import { AttendanceStatus } from "@/lib/types";

const STATUS_STYLE: Record<AttendanceStatus, { label: string; bg: string; color: string }> = {
  present: { label: "Present", bg: "bg-emerald-500", color: "text-white" },
  absent: { label: "Absent", bg: "bg-red-500", color: "text-white" },
  late: { label: "Late", bg: "bg-amber-500", color: "text-white" },
  excused: { label: "Excused", bg: "bg-blue-500", color: "text-white" },
};

export default function SessionDetailPage() {
  const auth = useAuth();
  const store = useStore();
  const { classId, sessionId } = useParams<{ classId: string; sessionId: string }>();

  if (!auth) return null;

  const cls = store.classes.find((c) => c.id === classId);
  const session = store.sessions.find((s) => s.id === sessionId);
  const records = store.getRecordsBySession(sessionId);
  const today = new Date().toISOString().split("T")[0];
  const isToday = session?.date === today;

  if (!cls || !session) {
    return (
      <div className="text-center py-16">
        <p className="text-stone-400 text-sm">Session not found</p>
      </div>
    );
  }

  return (
    <div>
      <Link
        href={`/classes/${classId}/attendance`}
        className="inline-flex items-center gap-1.5 text-stone-500 hover:text-stone-800 text-sm mb-4 transition-colors"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
        Back to Attendance
      </Link>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-stone-900 tracking-tight">{cls.name}</h1>
        <p className="text-stone-500 text-sm mt-1">
          {new Date(session.date + "T00:00:00").toLocaleDateString("en-AU", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          {!isToday && <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-stone-100 text-stone-500">Read-only</span>}
        </p>
      </div>

      {/* Summary */}
      <div className="flex items-center gap-4 mb-6 bg-white rounded-xl border border-stone-200 px-5 py-3">
        <span className="text-xs font-medium text-stone-500 mr-auto">{records.length} students</span>
        {(["present", "absent", "late", "excused"] as AttendanceStatus[]).map((s) => {
          const count = records.filter((r) => r.status === s).length;
          return (
            <div key={s} className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${STATUS_STYLE[s].bg}`} />
              <span className="text-xs font-semibold text-stone-600">{count}</span>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
        <div className="divide-y divide-stone-100">
          {records.map((record) => {
            const student = store.students.find((s) => s.id === record.studentId);
            if (!student) return null;
            const style = STATUS_STYLE[record.status];
            return (
              <div key={record.id} className="px-5 py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center text-stone-500 font-medium text-xs flex-shrink-0">
                    {student.firstName[0]}{student.lastName[0]}
                  </div>
                  <p className="text-sm font-medium text-stone-900">{student.firstName} {student.lastName}</p>
                </div>
                <span className={`px-2.5 py-1 text-xs font-medium rounded-lg ${style.bg} ${style.color}`}>
                  {style.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
