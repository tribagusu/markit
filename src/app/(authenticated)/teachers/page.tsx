"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { useAuth } from "@/lib/use-auth";

export default function TeachersPage() {
  const auth = useAuth();
  const store = useStore();
  const [showInvite, setShowInvite] = useState(false);
  const [inviteName, setInviteName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");

  if (!auth) return null;

  const teachers = store.getTeachersByTenant(auth.tenantId);

  function handleInvite() {
    if (!inviteName.trim() || !inviteEmail.trim()) return;
    store.addUser({
      tenantId: auth.tenantId,
      name: inviteName.trim(),
      email: inviteEmail.trim(),
      role: "teacher",
      active: true,
    });
    setInviteName("");
    setInviteEmail("");
    setShowInvite(false);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-stone-900 tracking-tight">Teachers</h1>
          <p className="text-stone-500 text-sm mt-1">{teachers.filter((t) => t.active).length} active teachers</p>
        </div>
        <button
          onClick={() => setShowInvite(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Invite Teacher
        </button>
      </div>

      {showInvite && (
        <div className="bg-white rounded-xl border border-amber-200 p-5 mb-6 shadow-sm">
          <h3 className="font-semibold text-stone-900 text-sm mb-4">Invite Teacher</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Full Name *</label>
              <input type="text" value={inviteName} onChange={(e) => setInviteName(e.target.value)} placeholder="e.g. Jane Smith"
                className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-lg text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400" />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Email *</label>
              <input type="email" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} placeholder="jane@school.edu.au"
                className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-lg text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400" />
            </div>
          </div>
          <p className="text-xs text-stone-400 mt-2">In demo mode, no actual email is sent. The teacher account is created immediately.</p>
          <div className="flex items-center gap-2 mt-4">
            <button onClick={handleInvite} disabled={!inviteName.trim() || !inviteEmail.trim()}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer">
              Send Invite
            </button>
            <button onClick={() => setShowInvite(false)} className="px-4 py-2 text-stone-500 hover:text-stone-700 text-sm font-medium cursor-pointer">Cancel</button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
        {teachers.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <p className="text-stone-400 text-sm">No teachers yet</p>
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {teachers.map((teacher) => {
              const assignedClasses = store.getClassesByTeacher(teacher.id).filter((c) => c.status === "active");
              return (
                <div key={teacher.id} className="px-5 py-4 flex items-center justify-between hover:bg-stone-50/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
                      {teacher.name.split(" ").map((n) => n[0]).join("")}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-stone-900">{teacher.name}</p>
                        {!teacher.active && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-stone-100 text-stone-500">Inactive</span>
                        )}
                      </div>
                      <p className="text-xs text-stone-400 mt-0.5">{teacher.email}</p>
                      {assignedClasses.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-1.5">
                          {assignedClasses.map((cls) => (
                            <span key={cls.id} className="text-xs px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-100">
                              {cls.name}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => store.updateUser(teacher.id, { active: !teacher.active })}
                    className={`text-xs font-medium px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                      teacher.active
                        ? "border-stone-200 text-stone-500 hover:border-red-200 hover:text-red-600 hover:bg-red-50"
                        : "border-amber-200 text-amber-600 hover:bg-amber-50"
                    }`}
                  >
                    {teacher.active ? "Deactivate" : "Activate"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
