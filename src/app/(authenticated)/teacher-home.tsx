"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import { AuthState } from "@/lib/types";

export default function TeacherHome({ auth }: { auth: AuthState }) {
  const store = useStore();
  const myClasses = store.getClassesByTeacher(auth.userId).filter((c) => c.status === "active");

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-stone-900 tracking-tight">My Classes</h1>
        <p className="text-stone-500 text-sm mt-1">
          Welcome back, {auth.userName.split(" ")[0]} &middot;{" "}
          {new Date().toLocaleDateString("en-AU", { weekday: "long", day: "numeric", month: "long" })}
        </p>
      </div>

      {myClasses.length === 0 ? (
        <div className="bg-white rounded-xl border border-stone-200 px-6 py-16 text-center">
          <p className="text-stone-500 text-sm font-medium">No classes assigned</p>
          <p className="text-stone-400 text-xs mt-1">Ask your admin to assign you to a class</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {myClasses.map((cls) => {
            const enrolled = store.getStudentsByClass(cls.id);
            return (
              <Link
                key={cls.id}
                href={`/classes/${cls.id}/attendance`}
                className="group bg-white rounded-xl border border-stone-200 p-5 hover:border-amber-400 hover:shadow-md hover:shadow-amber-100/50 transition-all duration-200"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 group-hover:bg-amber-100 flex items-center justify-center transition-colors">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#b45309" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z" />
                      <path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z" />
                    </svg>
                  </div>
                  <svg className="text-stone-300 group-hover:text-amber-600 transition-colors" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6"/></svg>
                </div>
                <h3 className="font-semibold text-stone-900 text-sm">{cls.name}</h3>
                {cls.description && <p className="text-stone-400 text-xs mt-1 line-clamp-1">{cls.description}</p>}
                <div className="mt-3 flex items-center gap-1.5 text-stone-400 text-xs">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
                  {enrolled.length} students
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
