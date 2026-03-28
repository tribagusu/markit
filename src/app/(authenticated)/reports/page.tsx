"use client";

import { useState, useMemo } from "react";
import { useStore } from "@/lib/store";
import { useAuth } from "@/lib/use-auth";
import { AttendanceStatus } from "@/lib/types";

export default function ReportsPage() {
  const auth = useAuth();
  const store = useStore();
  const [selectedClass, setSelectedClass] = useState<string>("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  if (!auth) return null;

  const classes = store.getClassesByTenant(auth.tenantId).filter((c) => c.status === "active");

  // Build report data
  const reportData = useMemo(() => {
    // Get relevant sessions
    let sessions = store.sessions.filter((s) => {
      const cls = classes.find((c) => c.id === s.classId);
      if (!cls) return false;
      if (selectedClass !== "all" && s.classId !== selectedClass) return false;
      if (dateFrom && s.date < dateFrom) return false;
      if (dateTo && s.date > dateTo) return false;
      return true;
    });

    // Per-student attendance
    const studentMap = new Map<string, { name: string; present: number; absent: number; late: number; excused: number; total: number }>();

    sessions.forEach((session) => {
      const records = store.getRecordsBySession(session.id);
      records.forEach((r) => {
        const student = store.students.find((s) => s.id === r.studentId);
        if (!student) return;
        const key = student.id;
        if (!studentMap.has(key)) {
          studentMap.set(key, { name: `${student.firstName} ${student.lastName}`, present: 0, absent: 0, late: 0, excused: 0, total: 0 });
        }
        const entry = studentMap.get(key)!;
        entry[r.status]++;
        entry.total++;
      });
    });

    // Per-class session summary
    const classSummaries = classes
      .filter((c) => selectedClass === "all" || c.id === selectedClass)
      .map((cls) => {
        const classSessions = sessions.filter((s) => s.classId === cls.id);
        return {
          classId: cls.id,
          className: cls.name,
          sessions: classSessions.map((session) => {
            const records = store.getRecordsBySession(session.id);
            return {
              date: session.date,
              present: records.filter((r) => r.status === "present").length,
              absent: records.filter((r) => r.status === "absent").length,
              late: records.filter((r) => r.status === "late").length,
              excused: records.filter((r) => r.status === "excused").length,
              total: records.length,
            };
          }),
        };
      })
      .filter((c) => c.sessions.length > 0);

    return {
      students: Array.from(studentMap.entries())
        .map(([id, data]) => ({ id, ...data, percentage: data.total > 0 ? Math.round((data.present / data.total) * 100) : 0 }))
        .sort((a, b) => a.percentage - b.percentage),
      classSummaries,
      sessions,
    };
  }, [store, classes, selectedClass, dateFrom, dateTo]);

  function exportCSV() {
    const rows: string[][] = [["Student", "Class", "Date", "Status"]];
    reportData.sessions.forEach((session) => {
      const cls = classes.find((c) => c.id === session.classId);
      const records = store.getRecordsBySession(session.id);
      records.forEach((r) => {
        const student = store.students.find((s) => s.id === r.studentId);
        if (student && cls) {
          rows.push([`${student.firstName} ${student.lastName}`, cls.name, session.date, r.status]);
        }
      });
    });
    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `attendance-report-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-stone-900 tracking-tight">Reports</h1>
          <p className="text-stone-500 text-sm mt-1">Attendance summaries and exports</p>
        </div>
        <button
          onClick={exportCSV}
          disabled={reportData.sessions.length === 0}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-stone-200 hover:border-amber-300 text-stone-700 text-sm font-medium rounded-lg transition-colors cursor-pointer disabled:opacity-50"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7,10 12,15 17,10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 mb-6 bg-white rounded-xl border border-stone-200 px-5 py-3">
        <div>
          <label className="block text-xs font-medium text-stone-500 mb-1">Class</label>
          <select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)}
            className="px-3 py-1.5 bg-stone-50 border border-stone-200 rounded-lg text-sm text-stone-900 focus:outline-none focus:border-amber-400">
            <option value="all">All Classes</option>
            {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-stone-500 mb-1">From</label>
          <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)}
            className="px-3 py-1.5 bg-stone-50 border border-stone-200 rounded-lg text-sm text-stone-900 focus:outline-none focus:border-amber-400" />
        </div>
        <div>
          <label className="block text-xs font-medium text-stone-500 mb-1">To</label>
          <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)}
            className="px-3 py-1.5 bg-stone-50 border border-stone-200 rounded-lg text-sm text-stone-900 focus:outline-none focus:border-amber-400" />
        </div>
      </div>

      {/* Per-student attendance */}
      <div className="bg-white rounded-xl border border-stone-200 overflow-hidden mb-6">
        <div className="px-5 py-4 border-b border-stone-100">
          <h2 className="font-semibold text-stone-900 text-sm">Attendance by Student</h2>
        </div>
        {reportData.students.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <p className="text-stone-400 text-sm">No attendance data for the selected filters</p>
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {reportData.students.map((student) => (
              <div key={student.id} className="px-5 py-3 flex items-center justify-between">
                <div className="flex items-center gap-3 min-w-0">
                  <p className="text-sm font-medium text-stone-900">{student.name}</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="hidden sm:flex items-center gap-2 text-xs text-stone-400">
                    <span className="text-emerald-600">{student.present}P</span>
                    <span className="text-red-500">{student.absent}A</span>
                    <span className="text-amber-600">{student.late}L</span>
                    <span className="text-blue-600">{student.excused}E</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-24 h-2 bg-stone-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${student.percentage >= 80 ? "bg-emerald-500" : student.percentage >= 60 ? "bg-amber-500" : "bg-red-500"}`}
                        style={{ width: `${student.percentage}%` }}
                      />
                    </div>
                    <span className={`text-sm font-semibold w-10 text-right ${student.percentage >= 80 ? "text-emerald-600" : student.percentage >= 60 ? "text-amber-600" : "text-red-600"}`}>
                      {student.percentage}%
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Per-class session summary */}
      {reportData.classSummaries.map((cls) => (
        <div key={cls.classId} className="bg-white rounded-xl border border-stone-200 overflow-hidden mb-6">
          <div className="px-5 py-4 border-b border-stone-100">
            <h2 className="font-semibold text-stone-900 text-sm">{cls.className} — Session Summary</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-stone-100 text-stone-500 text-xs">
                  <th className="text-left px-5 py-2.5 font-medium">Date</th>
                  <th className="text-center px-3 py-2.5 font-medium text-emerald-600">Present</th>
                  <th className="text-center px-3 py-2.5 font-medium text-red-500">Absent</th>
                  <th className="text-center px-3 py-2.5 font-medium text-amber-600">Late</th>
                  <th className="text-center px-3 py-2.5 font-medium text-blue-600">Excused</th>
                  <th className="text-center px-3 py-2.5 font-medium">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-50">
                {cls.sessions.map((session, i) => (
                  <tr key={i} className="hover:bg-stone-50/50">
                    <td className="px-5 py-2.5 text-stone-700">
                      {new Date(session.date + "T00:00:00").toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short" })}
                    </td>
                    <td className="text-center px-3 py-2.5 text-emerald-600 font-medium">{session.present}</td>
                    <td className="text-center px-3 py-2.5 text-red-500 font-medium">{session.absent}</td>
                    <td className="text-center px-3 py-2.5 text-amber-600 font-medium">{session.late}</td>
                    <td className="text-center px-3 py-2.5 text-blue-600 font-medium">{session.excused}</td>
                    <td className="text-center px-3 py-2.5 text-stone-500">{session.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}
