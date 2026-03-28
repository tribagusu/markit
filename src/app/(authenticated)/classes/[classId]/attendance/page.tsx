"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useStore } from "@/lib/store";
import { useAuth } from "@/lib/use-auth";
import { AttendanceStatus, Session } from "@/lib/types";

const STATUS_CONFIG: Record<AttendanceStatus, { label: string; color: string; bg: string; border: string; activeBg: string }> = {
  present: { label: "Present", color: "text-emerald-700", bg: "bg-emerald-50", border: "border-emerald-200", activeBg: "bg-emerald-500" },
  absent: { label: "Absent", color: "text-red-700", bg: "bg-red-50", border: "border-red-200", activeBg: "bg-red-500" },
  late: { label: "Late", color: "text-amber-700", bg: "bg-amber-50", border: "border-amber-200", activeBg: "bg-amber-500" },
  excused: { label: "Excused", color: "text-blue-700", bg: "bg-blue-50", border: "border-blue-200", activeBg: "bg-blue-500" },
};

const STATUSES: AttendanceStatus[] = ["present", "absent", "late", "excused"];

export default function AttendancePage() {
  const auth = useAuth();
  const store = useStore();
  const { classId } = useParams<{ classId: string }>();
  const [submitted, setSubmitted] = useState(false);
  const [localStatuses, setLocalStatuses] = useState<Record<string, AttendanceStatus>>({});
  const [initialized, setInitialized] = useState(false);

  const cls = store.classes.find((c) => c.id === classId);
  const students = store.getStudentsByClass(classId).filter((s) => s.status === "active");
  const today = new Date().toISOString().split("T")[0];

  // Get or create today's session
  let todaySession = store.getTodaySession(classId);

  // Initialize local statuses from existing records or default to "present"
  useEffect(() => {
    if (!auth || initialized) return;
    const session = store.getTodaySession(classId);
    const initial: Record<string, AttendanceStatus> = {};
    students.forEach((s) => {
      if (session) {
        const record = store.getRecordsBySession(session.id).find((r) => r.studentId === s.id);
        initial[s.id] = record?.status || "present";
      } else {
        initial[s.id] = "present";
      }
    });
    setLocalStatuses(initial);
    if (session) setSubmitted(true);
    setInitialized(true);
  }, [auth, initialized, classId, students, store]);

  if (!auth || !cls) return null;

  const isEditing = submitted;

  function cycleStatus(studentId: string) {
    setLocalStatuses((prev) => {
      const current = prev[studentId] || "present";
      const idx = STATUSES.indexOf(current);
      const next = STATUSES[(idx + 1) % STATUSES.length];
      return { ...prev, [studentId]: next };
    });
    if (submitted) setSubmitted(false);
  }

  function setAllPresent() {
    const updated: Record<string, AttendanceStatus> = {};
    students.forEach((s) => { updated[s.id] = "present"; });
    setLocalStatuses(updated);
    if (submitted) setSubmitted(false);
  }

  function handleSubmit() {
    if (!todaySession) {
      todaySession = store.createSession(classId, auth.userId);
    }
    students.forEach((s) => {
      const status = localStatuses[s.id] || "present";
      store.updateAttendance(todaySession!.id, s.id, status, auth.userId, auth.tenantId);
    });
    setSubmitted(true);
  }

  const counts = STATUSES.reduce((acc, s) => {
    acc[s] = Object.values(localStatuses).filter((v) => v === s).length;
    return acc;
  }, {} as Record<AttendanceStatus, number>);

  return (
    <div>
      <Link
        href={auth.role === "admin" ? `/classes/${classId}` : "/"}
        className="inline-flex items-center gap-1.5 text-stone-500 hover:text-stone-800 text-sm mb-4 transition-colors"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
        {auth.role === "admin" ? cls.name : "My Classes"}
      </Link>

      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-stone-900 tracking-tight">{cls.name}</h1>
          <p className="text-stone-500 text-sm mt-1">
            {new Date().toLocaleDateString("en-AU", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
            {isEditing && " · Editing"}
          </p>
        </div>
      </div>

      {/* Summary bar */}
      <div className="flex items-center gap-4 mb-6 bg-white rounded-xl border border-stone-200 px-5 py-3">
        <span className="text-xs font-medium text-stone-500 mr-auto">{students.length} students</span>
        {STATUSES.map((s) => (
          <div key={s} className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${STATUS_CONFIG[s].activeBg}`} />
            <span className={`text-xs font-semibold ${STATUS_CONFIG[s].color}`}>{counts[s]}</span>
          </div>
        ))}
      </div>

      {/* Mark All Present button */}
      <div className="flex items-center gap-2 mb-4">
        <button
          onClick={setAllPresent}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg border border-emerald-200 transition-colors cursor-pointer"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 11l3 3L22 4"/></svg>
          Mark All Present
        </button>
      </div>

      {/* Student list */}
      <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
        {students.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <p className="text-stone-400 text-sm">No students enrolled in this class</p>
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {students.map((student) => {
              const status = localStatuses[student.id] || "present";
              const config = STATUS_CONFIG[status];
              return (
                <div key={student.id} className="px-4 py-2.5 flex items-center justify-between hover:bg-stone-50/50 transition-colors">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${config.bg} ${config.color}`}>
                      {student.firstName[0]}{student.lastName[0]}
                    </div>
                    <p className="text-sm font-medium text-stone-900 truncate">
                      {student.firstName} {student.lastName}
                    </p>
                  </div>

                  {/* Status buttons */}
                  <div className="flex items-center gap-1">
                    {STATUSES.map((s) => {
                      const sc = STATUS_CONFIG[s];
                      const isActive = status === s;
                      return (
                        <button
                          key={s}
                          onClick={() => setLocalStatuses((prev) => ({ ...prev, [student.id]: s }))}
                          className={`
                            px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-all duration-150 cursor-pointer
                            ${isActive
                              ? `${sc.activeBg} text-white border-transparent shadow-sm`
                              : `bg-white ${sc.border} ${sc.color} opacity-40 hover:opacity-100`
                            }
                          `}
                        >
                          {sc.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Submit / Confirmation */}
      <div className="mt-6">
        {submitted ? (
          <div className="flex items-center gap-3 px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-xl">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>
            <div>
              <p className="text-sm font-medium text-emerald-800">Attendance saved</p>
              <p className="text-xs text-emerald-600 mt-0.5">You can edit today&apos;s attendance until midnight</p>
            </div>
          </div>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={students.length === 0}
            className="w-full sm:w-auto px-6 py-3 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white font-semibold rounded-xl transition-colors cursor-pointer shadow-sm shadow-amber-200"
          >
            {todaySession ? "Update Attendance" : "Submit Attendance"}
          </button>
        )}
      </div>

      {/* Session history link */}
      <div className="mt-8 pt-6 border-t border-stone-200">
        <h3 className="text-sm font-medium text-stone-500 mb-3">Past Sessions</h3>
        <SessionHistory classId={classId} currentSessionId={todaySession?.id} />
      </div>
    </div>
  );
}

function SessionHistory({ classId, currentSessionId }: { classId: string; currentSessionId?: string }) {
  const store = useStore();
  const sessions = store.getSessionsByClass(classId).filter((s) => s.id !== currentSessionId);

  if (sessions.length === 0) {
    return <p className="text-xs text-stone-400">No previous sessions</p>;
  }

  return (
    <div className="space-y-1.5">
      {sessions.map((session) => {
        const records = store.getRecordsBySession(session.id);
        const present = records.filter((r) => r.status === "present").length;
        const total = records.length;
        return (
          <Link
            key={session.id}
            href={`/classes/${classId}/attendance/${session.id}`}
            className="flex items-center justify-between px-4 py-2.5 bg-white border border-stone-200 rounded-lg hover:border-amber-300 transition-colors"
          >
            <span className="text-sm text-stone-700">
              {new Date(session.date + "T00:00:00").toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short" })}
            </span>
            <span className="text-xs text-stone-400">
              {present}/{total} present
            </span>
          </Link>
        );
      })}
    </div>
  );
}
