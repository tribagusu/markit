"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useStore } from "@/lib/store";
import { useAuth } from "@/lib/use-auth";

export default function ClassDetailPage() {
  const auth = useAuth();
  const store = useStore();
  const { classId } = useParams<{ classId: string }>();
  const [showAddStudent, setShowAddStudent] = useState(false);

  if (!auth) return null;

  const cls = store.classes.find((c) => c.id === classId);
  if (!cls) {
    return (
      <div className="text-center py-16">
        <p className="text-stone-400 text-sm">Class not found</p>
      </div>
    );
  }

  const enrolledStudents = store.getStudentsByClass(classId);
  const teacher = store.users.find((u) => cls.teacherIds.includes(u.id));
  const allStudents = store.getStudentsByTenant(auth.tenantId).filter((s) => s.status === "active");
  const unenrolledStudents = allStudents.filter(
    (s) => !enrolledStudents.some((es) => es.id === s.id)
  );

  return (
    <div>
      <div className="mb-8">
        <Link href="/classes" className="inline-flex items-center gap-1.5 text-stone-500 hover:text-stone-800 text-sm mb-4 transition-colors">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
          Classes
        </Link>
        <h1 className="text-2xl font-bold text-stone-900 tracking-tight">{cls.name}</h1>
        <div className="flex items-center gap-3 mt-1">
          {cls.description && <span className="text-stone-500 text-sm">{cls.description}</span>}
          {teacher && <span className="text-stone-400 text-sm">&middot; {teacher.name}</span>}
        </div>
      </div>

      {/* Roster */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-stone-900 text-sm">Student Roster ({enrolledStudents.length})</h2>
        {unenrolledStudents.length > 0 && (
          <button
            onClick={() => setShowAddStudent(!showAddStudent)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-amber-700 bg-amber-50 hover:bg-amber-100 rounded-lg transition-colors cursor-pointer border border-amber-200"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Add Student
          </button>
        )}
      </div>

      {showAddStudent && (
        <div className="bg-white rounded-xl border border-amber-200 p-4 mb-4 shadow-sm">
          <p className="text-xs font-medium text-stone-600 mb-2">Select students to add:</p>
          <div className="space-y-1 max-h-48 overflow-y-auto">
            {unenrolledStudents.map((student) => (
              <button
                key={student.id}
                onClick={() => {
                  store.enrollStudent(classId, student.id);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-stone-700 hover:bg-amber-50 rounded-lg transition-colors cursor-pointer text-left"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#b45309" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                {student.firstName} {student.lastName}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
        {enrolledStudents.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <p className="text-stone-400 text-sm">No students enrolled</p>
            <p className="text-stone-300 text-xs mt-1">Add students to this class to start tracking attendance</p>
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {enrolledStudents.map((student) => (
              <div key={student.id} className="px-5 py-3 flex items-center justify-between hover:bg-stone-50/50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center text-stone-500 font-medium text-xs flex-shrink-0">
                    {student.firstName[0]}{student.lastName[0]}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-stone-900">{student.firstName} {student.lastName}</p>
                    {student.email && <p className="text-xs text-stone-400">{student.email}</p>}
                  </div>
                </div>
                <button
                  onClick={() => store.unenrolStudent(classId, student.id)}
                  className="text-xs text-stone-400 hover:text-red-500 transition-colors cursor-pointer px-2 py-1 rounded hover:bg-red-50"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
