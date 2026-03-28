"use client";

import { useState } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { useAuth } from "@/lib/use-auth";
import { Class } from "@/lib/types";

export default function ClassesPage() {
  const auth = useAuth();
  const store = useStore();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Class | null>(null);

  if (!auth) return null;

  const classes = store.getClassesByTenant(auth.tenantId);
  const activeClasses = classes.filter((c) => c.status === "active");
  const archivedClasses = classes.filter((c) => c.status === "archived");
  const teachers = store.getTeachersByTenant(auth.tenantId).filter((t) => t.active);

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-stone-900 tracking-tight">Classes</h1>
          <p className="text-stone-500 text-sm mt-1">{activeClasses.length} active classes</p>
        </div>
        <button
          onClick={() => { setEditing(null); setShowForm(true); }}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          New Class
        </button>
      </div>

      {showForm && (
        <ClassForm
          cls={editing}
          teachers={teachers}
          onSave={(data) => {
            if (editing) {
              store.updateClass(editing.id, data);
            } else {
              store.addClass({ ...data, tenantId: auth.tenantId, status: "active" } as Omit<Class, "id">);
            }
            setShowForm(false);
            setEditing(null);
          }}
          onCancel={() => { setShowForm(false); setEditing(null); }}
        />
      )}

      <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
        {activeClasses.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <p className="text-stone-400 text-sm">No classes yet</p>
            <p className="text-stone-300 text-xs mt-1">Create your first class to get started</p>
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {activeClasses.map((cls) => {
              const enrolled = store.getStudentsByClass(cls.id);
              const teacher = store.users.find((u) => cls.teacherIds.includes(u.id));
              return (
                <div key={cls.id} className="px-5 py-4 flex items-center justify-between hover:bg-stone-50/50 transition-colors">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center flex-shrink-0">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#b45309" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z"/><path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"/></svg>
                    </div>
                    <div className="min-w-0">
                      <Link href={`/classes/${cls.id}`} className="text-sm font-medium text-stone-900 hover:text-amber-700 transition-colors">
                        {cls.name}
                      </Link>
                      <div className="flex items-center gap-2 mt-0.5 text-xs text-stone-400">
                        <span>{enrolled.length} students</span>
                        {teacher && <><span>&middot;</span><span>{teacher.name}</span></>}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => { setEditing(cls); setShowForm(true); }}
                      className="text-stone-400 hover:text-stone-600 transition-colors cursor-pointer p-2 rounded-lg hover:bg-stone-100"
                      title="Edit"
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                    </button>
                    <button
                      onClick={() => store.updateClass(cls.id, { status: "archived" })}
                      className="text-stone-400 hover:text-stone-600 transition-colors cursor-pointer p-2 rounded-lg hover:bg-stone-100"
                      title="Archive"
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="21,8 21,21 3,21 3,8"/><rect x="1" y="3" width="22" height="5"/><line x1="10" y1="12" x2="14" y2="12"/></svg>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {archivedClasses.length > 0 && (
        <div className="mt-6">
          <h2 className="text-sm font-medium text-stone-500 mb-3">Archived ({archivedClasses.length})</h2>
          <div className="bg-white rounded-xl border border-stone-200 overflow-hidden opacity-60 hover:opacity-100 transition-opacity">
            <div className="divide-y divide-stone-100">
              {archivedClasses.map((cls) => (
                <div key={cls.id} className="px-5 py-3.5 flex items-center justify-between">
                  <p className="text-sm text-stone-500">{cls.name}</p>
                  <button
                    onClick={() => store.updateClass(cls.id, { status: "active" })}
                    className="text-xs text-amber-600 hover:text-amber-700 font-medium cursor-pointer"
                  >
                    Restore
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ClassForm({
  cls,
  teachers,
  onSave,
  onCancel,
}: {
  cls: Class | null;
  teachers: { id: string; name: string }[];
  onSave: (data: Partial<Class>) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(cls?.name || "");
  const [description, setDescription] = useState(cls?.description || "");
  const [teacherId, setTeacherId] = useState(cls?.teacherIds[0] || "");

  return (
    <div className="bg-white rounded-xl border border-amber-200 p-5 mb-6 shadow-sm">
      <h3 className="font-semibold text-stone-900 text-sm mb-4">{cls ? "Edit Class" : "New Class"}</h3>
      <div className="space-y-3">
        <div>
          <label className="block text-xs font-medium text-stone-600 mb-1">Class Name *</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. English 101 — Term 1"
            className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-lg text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400" />
        </div>
        <div>
          <label className="block text-xs font-medium text-stone-600 mb-1">Description</label>
          <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Optional description"
            className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-lg text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400" />
        </div>
        <div>
          <label className="block text-xs font-medium text-stone-600 mb-1">Assigned Teacher</label>
          <select value={teacherId} onChange={(e) => setTeacherId(e.target.value)}
            className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-lg text-sm text-stone-900 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400">
            <option value="">No teacher assigned</option>
            {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </div>
      </div>
      <div className="flex items-center gap-2 mt-4">
        <button onClick={() => { if (!name.trim()) return; onSave({ name: name.trim(), description: description.trim() || undefined, teacherIds: teacherId ? [teacherId] : [] }); }}
          disabled={!name.trim()}
          className="px-4 py-2 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer">
          {cls ? "Save Changes" : "Create Class"}
        </button>
        <button onClick={onCancel} className="px-4 py-2 text-stone-500 hover:text-stone-700 text-sm font-medium cursor-pointer">Cancel</button>
      </div>
    </div>
  );
}
