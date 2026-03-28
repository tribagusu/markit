"use client";

import { useState, useRef } from "react";
import { useStore } from "@/lib/store";
import { useAuth } from "@/lib/use-auth";
import { Student } from "@/lib/types";

interface CSVRow {
  first_name: string;
  last_name: string;
  email?: string;
  student_id?: string;
  valid: boolean;
  errors: string[];
}

export default function StudentsPage() {
  const auth = useAuth();
  const store = useStore();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Student | null>(null);
  const [filter, setFilter] = useState<"all" | "active" | "inactive">("active");
  const [csvRows, setCsvRows] = useState<CSVRow[] | null>(null);
  const [csvTargetClass, setCsvTargetClass] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!auth) return null;

  const allStudents = store.getStudentsByTenant(auth.tenantId);
  const filtered = filter === "all" ? allStudents : allStudents.filter((s) => s.status === filter);
  const classes = store.getClassesByTenant(auth.tenantId).filter((c) => c.status === "active");

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-stone-900 tracking-tight">Students</h1>
          <p className="text-stone-500 text-sm mt-1">{allStudents.filter((s) => s.status === "active").length} active students</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-stone-200 hover:border-amber-300 text-stone-700 text-sm font-medium rounded-lg transition-colors cursor-pointer"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17,8 12,3 7,8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
            Import CSV
          </button>
          <input ref={fileInputRef} type="file" accept=".csv" className="hidden" onChange={(e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (ev) => {
              const text = ev.target?.result as string;
              const lines = text.trim().split("\n");
              if (lines.length < 2) return;
              const headers = lines[0].split(",").map((h) => h.trim().toLowerCase().replace(/"/g, ""));
              const fnIdx = headers.indexOf("first_name");
              const lnIdx = headers.indexOf("last_name");
              const emailIdx = headers.indexOf("email");
              const rows: CSVRow[] = lines.slice(1).map((line) => {
                const cols = line.split(",").map((c) => c.trim().replace(/"/g, ""));
                const errors: string[] = [];
                const fn = fnIdx >= 0 ? cols[fnIdx] : "";
                const ln = lnIdx >= 0 ? cols[lnIdx] : "";
                if (!fn) errors.push("Missing first_name");
                if (!ln) errors.push("Missing last_name");
                return {
                  first_name: fn || "",
                  last_name: ln || "",
                  email: emailIdx >= 0 ? cols[emailIdx] : undefined,
                  valid: errors.length === 0,
                  errors,
                };
              });
              setCsvRows(rows);
            };
            reader.readAsText(file);
            e.target.value = "";
          }} />
          <button
            onClick={() => { setEditing(null); setShowForm(true); }}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Add Student
          </button>
        </div>
      </div>

      {/* CSV Preview */}
      {csvRows && (
        <div className="bg-white rounded-xl border border-amber-200 p-5 mb-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-stone-900 text-sm">CSV Import Preview</h3>
            <button onClick={() => setCsvRows(null)} className="text-stone-400 hover:text-stone-600 cursor-pointer text-sm">Cancel</button>
          </div>
          <div className="mb-3">
            <label className="block text-xs font-medium text-stone-600 mb-1">Enrol in class (optional)</label>
            <select value={csvTargetClass} onChange={(e) => setCsvTargetClass(e.target.value)}
              className="px-3 py-1.5 bg-stone-50 border border-stone-200 rounded-lg text-sm text-stone-900 focus:outline-none focus:border-amber-400">
              <option value="">No class</option>
              {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="border border-stone-200 rounded-lg overflow-hidden mb-4">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-stone-50 text-xs text-stone-500">
                  <th className="text-left px-3 py-2 font-medium">First Name</th>
                  <th className="text-left px-3 py-2 font-medium">Last Name</th>
                  <th className="text-left px-3 py-2 font-medium">Email</th>
                  <th className="text-center px-3 py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {csvRows.map((row, i) => (
                  <tr key={i} className={row.valid ? "" : "bg-red-50"}>
                    <td className="px-3 py-2 text-stone-700">{row.first_name || <span className="text-red-400 italic">missing</span>}</td>
                    <td className="px-3 py-2 text-stone-700">{row.last_name || <span className="text-red-400 italic">missing</span>}</td>
                    <td className="px-3 py-2 text-stone-400">{row.email || "—"}</td>
                    <td className="px-3 py-2 text-center">
                      {row.valid ? (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">Valid</span>
                      ) : (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-600">{row.errors.join(", ")}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                const valid = csvRows.filter((r) => r.valid);
                valid.forEach((row) => {
                  const newStudent = store.addStudent({ tenantId: auth.tenantId, firstName: row.first_name, lastName: row.last_name, email: row.email, status: "active" });
                  if (csvTargetClass) store.enrollStudent(csvTargetClass, newStudent.id);
                });
                setCsvRows(null);
                setCsvTargetClass("");
              }}
              disabled={csvRows.filter((r) => r.valid).length === 0}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
            >
              Import {csvRows.filter((r) => r.valid).length} valid rows
            </button>
            <span className="text-xs text-stone-400">
              {csvRows.filter((r) => !r.valid).length} rows with errors will be skipped
            </span>
          </div>
        </div>
      )}

      {/* Filter */}
      <div className="flex gap-1 mb-4 bg-stone-100 rounded-lg p-1 w-fit">
        {(["active", "inactive", "all"] as const).map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer capitalize ${filter === f ? "bg-white text-stone-900 shadow-sm" : "text-stone-500 hover:text-stone-700"}`}>
            {f}
          </button>
        ))}
      </div>

      {showForm && (
        <StudentForm
          student={editing}
          classes={classes}
          enrolments={editing ? store.enrolments.filter((e) => e.studentId === editing.id) : []}
          onSave={(data, classIds) => {
            if (editing) {
              store.updateStudent(editing.id, data);
              // Update enrolments
              const currentClassIds = store.enrolments.filter((e) => e.studentId === editing.id).map((e) => e.classId);
              currentClassIds.forEach((cid) => { if (!classIds.includes(cid)) store.unenrolStudent(cid, editing.id); });
              classIds.forEach((cid) => { if (!currentClassIds.includes(cid)) store.enrollStudent(cid, editing.id); });
            } else {
              const newStudent = store.addStudent({ ...data, tenantId: auth.tenantId } as Omit<Student, "id">);
              classIds.forEach((cid) => store.enrollStudent(cid, newStudent.id));
            }
            setShowForm(false);
            setEditing(null);
          }}
          onCancel={() => { setShowForm(false); setEditing(null); }}
        />
      )}

      <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <p className="text-stone-400 text-sm">No students found</p>
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {filtered.map((student) => {
              const studentClasses = store.enrolments
                .filter((e) => e.studentId === student.id)
                .map((e) => classes.find((c) => c.id === e.classId))
                .filter(Boolean);
              return (
                <div key={student.id} className="px-5 py-3.5 flex items-center justify-between hover:bg-stone-50/50 transition-colors">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-stone-100 flex items-center justify-center flex-shrink-0 text-stone-500 font-medium text-xs">
                      {student.firstName[0]}{student.lastName[0]}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-stone-900">{student.firstName} {student.lastName}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        {student.email && <span className="text-xs text-stone-400 truncate">{student.email}</span>}
                        {studentClasses.length > 0 && (
                          <span className="text-xs text-stone-400">
                            {studentClasses.length === 1 ? studentClasses[0]?.name : `${studentClasses.length} classes`}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${student.status === "active" ? "bg-emerald-50 text-emerald-700" : "bg-stone-100 text-stone-500"}`}>
                      {student.status}
                    </span>
                    <button
                      onClick={() => { setEditing(student); setShowForm(true); }}
                      className="text-stone-400 hover:text-stone-600 transition-colors cursor-pointer p-1.5 rounded-lg hover:bg-stone-100"
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function StudentForm({
  student,
  classes,
  enrolments,
  onSave,
  onCancel,
}: {
  student: Student | null;
  classes: { id: string; name: string }[];
  enrolments: { classId: string }[];
  onSave: (data: Partial<Student>, classIds: string[]) => void;
  onCancel: () => void;
}) {
  const [firstName, setFirstName] = useState(student?.firstName || "");
  const [lastName, setLastName] = useState(student?.lastName || "");
  const [email, setEmail] = useState(student?.email || "");
  const [status, setStatus] = useState(student?.status || "active");
  const [selectedClasses, setSelectedClasses] = useState<string[]>(enrolments.map((e) => e.classId));

  function toggleClass(classId: string) {
    setSelectedClasses((prev) =>
      prev.includes(classId) ? prev.filter((id) => id !== classId) : [...prev, classId]
    );
  }

  return (
    <div className="bg-white rounded-xl border border-amber-200 p-5 mb-6 shadow-sm">
      <h3 className="font-semibold text-stone-900 text-sm mb-4">{student ? "Edit Student" : "Add Student"}</h3>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-stone-600 mb-1">First Name *</label>
          <input type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="First name"
            className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-lg text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400" />
        </div>
        <div>
          <label className="block text-xs font-medium text-stone-600 mb-1">Last Name *</label>
          <input type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Last name"
            className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-lg text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 mt-3">
        <div>
          <label className="block text-xs font-medium text-stone-600 mb-1">Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Optional"
            className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-lg text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400" />
        </div>
        <div>
          <label className="block text-xs font-medium text-stone-600 mb-1">Status</label>
          <select value={status} onChange={(e) => setStatus(e.target.value as "active" | "inactive")}
            className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-lg text-sm text-stone-900 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400">
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>
      {classes.length > 0 && (
        <div className="mt-3">
          <label className="block text-xs font-medium text-stone-600 mb-2">Enrol in Classes</label>
          <div className="flex flex-wrap gap-2">
            {classes.map((cls) => (
              <button key={cls.id} onClick={() => toggleClass(cls.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${selectedClasses.includes(cls.id) ? "bg-amber-50 border-amber-300 text-amber-800" : "bg-stone-50 border-stone-200 text-stone-500 hover:border-stone-300"}`}>
                {cls.name}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="flex items-center gap-2 mt-4">
        <button
          onClick={() => {
            if (!firstName.trim() || !lastName.trim()) return;
            onSave({ firstName: firstName.trim(), lastName: lastName.trim(), email: email.trim() || undefined, status }, selectedClasses);
          }}
          disabled={!firstName.trim() || !lastName.trim()}
          className="px-4 py-2 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer">
          {student ? "Save Changes" : "Add Student"}
        </button>
        <button onClick={onCancel} className="px-4 py-2 text-stone-500 hover:text-stone-700 text-sm font-medium cursor-pointer">Cancel</button>
      </div>
    </div>
  );
}
