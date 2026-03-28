"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { users } from "@/lib/mock-data";
import { UserRole, User } from "@/lib/types";
import { COOKIE_NAME, serializeAuth } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [step, setStep] = useState<"role" | "identity">("role");

  // For mock purposes, show all users grouped by role
  // In production, tenant would be resolved from subdomain
  const admins = users.filter((u) => u.role === "admin" && u.active);
  const teachers = users.filter((u) => u.role === "teacher" && u.active);

  function handleRoleSelect(role: UserRole) {
    setSelectedRole(role);
    const pool = role === "admin" ? admins : teachers;
    if (pool.length === 1) {
      handleLogin(pool[0]);
    } else {
      setStep("identity");
    }
  }

  function handleLogin(user: User) {
    setSelectedUser(user);
    const auth = {
      role: user.role,
      userId: user.id,
      userName: user.name,
      tenantId: user.tenantId,
    };
    document.cookie = `${COOKIE_NAME}=${serializeAuth(auth)};path=/;max-age=${60 * 60 * 24 * 7}`;
    router.push("/");
    router.refresh();
  }

  return (
    <div className="min-h-full flex bg-noise">
      {/* Left decorative panel */}
      <div className="hidden lg:flex lg:w-[480px] xl:w-[560px] bg-stone-900 relative overflow-hidden flex-col justify-between p-12">
        {/* Decorative circles */}
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-amber-700/20" />
        <div className="absolute -bottom-32 -left-16 w-80 h-80 rounded-full bg-amber-600/10" />
        <div className="absolute top-1/2 right-12 w-48 h-48 rounded-full bg-amber-500/5" />

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-amber-600 flex items-center justify-center">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 11l3 3L22 4" />
                <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
              </svg>
            </div>
            <span className="text-2xl font-bold text-white tracking-tight">MarkIt</span>
          </div>
          <p className="text-stone-400 text-sm mt-4 max-w-xs leading-relaxed">
            Attendance tracking that&apos;s simple, reliable, and built for small colleges.
          </p>
        </div>

        <div className="relative z-10 space-y-6">
          <div className="flex items-start gap-4">
            <div className="w-8 h-8 rounded-full bg-amber-600/20 flex items-center justify-center flex-shrink-0 mt-0.5">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#d97706" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83"/></svg>
            </div>
            <div>
              <p className="text-white text-sm font-semibold">Mark in under 2 minutes</p>
              <p className="text-stone-500 text-xs mt-0.5">Tap-to-mark attendance for your entire class</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="w-8 h-8 rounded-full bg-amber-600/20 flex items-center justify-center flex-shrink-0 mt-0.5">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#d97706" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14,2 14,8 20,8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
            </div>
            <div>
              <p className="text-white text-sm font-semibold">Export anytime</p>
              <p className="text-stone-500 text-xs mt-0.5">CSV reports ready for stakeholders</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="w-8 h-8 rounded-full bg-amber-600/20 flex items-center justify-center flex-shrink-0 mt-0.5">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#d97706" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>
            </div>
            <div>
              <p className="text-white text-sm font-semibold">$29/month flat</p>
              <p className="text-stone-500 text-xs mt-0.5">No per-user fees. No feature tiers.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right login panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-3 mb-10">
            <div className="w-9 h-9 rounded-lg bg-amber-600 flex items-center justify-center">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 11l3 3L22 4" />
                <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
              </svg>
            </div>
            <span className="text-xl font-bold text-stone-900 tracking-tight">MarkIt</span>
          </div>

          {step === "role" ? (
            <>
              <h1 className="text-2xl font-bold text-stone-900 tracking-tight">
                Sign in to MarkIt
              </h1>
              <p className="text-stone-500 text-sm mt-2 mb-8">
                Choose your role to continue. This is a demo — no password needed.
              </p>

              <div className="space-y-3">
                <button
                  onClick={() => handleRoleSelect("admin")}
                  className="group w-full flex items-center gap-4 p-4 rounded-xl border-2 border-stone-200 hover:border-amber-500 bg-white hover:bg-amber-50/50 transition-all duration-200 cursor-pointer text-left"
                >
                  <div className="w-12 h-12 rounded-xl bg-amber-100 group-hover:bg-amber-200 flex items-center justify-center transition-colors">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#92400e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 15a3 3 0 100-6 3 3 0 000 6z" />
                      <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-semibold text-stone-900 text-sm">Administrator</p>
                    <p className="text-stone-500 text-xs mt-0.5">Manage classes, students, teachers, and view reports</p>
                  </div>
                  <svg className="ml-auto text-stone-300 group-hover:text-amber-600 transition-colors" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6"/></svg>
                </button>

                <button
                  onClick={() => handleRoleSelect("teacher")}
                  className="group w-full flex items-center gap-4 p-4 rounded-xl border-2 border-stone-200 hover:border-amber-500 bg-white hover:bg-amber-50/50 transition-all duration-200 cursor-pointer text-left"
                >
                  <div className="w-12 h-12 rounded-xl bg-amber-100 group-hover:bg-amber-200 flex items-center justify-center transition-colors">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#92400e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
                      <circle cx="9" cy="7" r="4" />
                      <path d="M23 21v-2a4 4 0 00-3-3.87" />
                      <path d="M16 3.13a4 4 0 010 7.75" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-semibold text-stone-900 text-sm">Teacher</p>
                    <p className="text-stone-500 text-xs mt-0.5">Mark attendance for your assigned classes</p>
                  </div>
                  <svg className="ml-auto text-stone-300 group-hover:text-amber-600 transition-colors" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6"/></svg>
                </button>
              </div>

              <p className="text-center text-stone-400 text-xs mt-8">
                Demo mode &middot; Data resets on page reload
              </p>
            </>
          ) : (
            <>
              <button
                onClick={() => { setStep("role"); setSelectedRole(null); }}
                className="flex items-center gap-1.5 text-stone-500 hover:text-stone-800 text-sm mb-6 transition-colors cursor-pointer"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
                Back
              </button>

              <h1 className="text-2xl font-bold text-stone-900 tracking-tight">
                Choose your identity
              </h1>
              <p className="text-stone-500 text-sm mt-2 mb-8">
                Select which {selectedRole} account to use.
              </p>

              <div className="space-y-2">
                {(selectedRole === "admin" ? admins : teachers).map((user) => (
                  <button
                    key={user.id}
                    onClick={() => handleLogin(user)}
                    className="group w-full flex items-center gap-3 p-3.5 rounded-xl border-2 border-stone-200 hover:border-amber-500 bg-white hover:bg-amber-50/50 transition-all duration-200 cursor-pointer text-left"
                  >
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                      {user.name.split(" ").map((n) => n[0]).join("")}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-stone-900 text-sm truncate">{user.name}</p>
                      <p className="text-stone-400 text-xs truncate">{user.email}</p>
                    </div>
                    <svg className="ml-auto text-stone-300 group-hover:text-amber-600 transition-colors flex-shrink-0" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6"/></svg>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
