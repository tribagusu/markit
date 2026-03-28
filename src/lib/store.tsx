"use client";

import { createContext, useContext, useState, useCallback, ReactNode } from "react";
import {
  Tenant,
  User,
  Student,
  Class,
  ClassEnrolment,
  Session,
  AttendanceRecord,
  AuditLogEntry,
  AttendanceStatus,
} from "./types";
import {
  tenants as initialTenants,
  users as initialUsers,
  students as initialStudents,
  classes as initialClasses,
  enrolments as initialEnrolments,
  sessions as initialSessions,
  attendanceRecords as initialRecords,
  auditLog as initialAuditLog,
} from "./mock-data";

interface StoreState {
  tenants: Tenant[];
  users: User[];
  students: Student[];
  classes: Class[];
  enrolments: ClassEnrolment[];
  sessions: Session[];
  attendanceRecords: AttendanceRecord[];
  auditLog: AuditLogEntry[];
}

interface StoreActions {
  // Classes
  addClass: (cls: Omit<Class, "id">) => Class;
  updateClass: (id: string, updates: Partial<Class>) => void;
  // Students
  addStudent: (student: Omit<Student, "id">) => Student;
  updateStudent: (id: string, updates: Partial<Student>) => void;
  // Enrolments
  enrollStudent: (classId: string, studentId: string) => void;
  unenrolStudent: (classId: string, studentId: string) => void;
  // Users (teachers)
  addUser: (user: Omit<User, "id">) => User;
  updateUser: (id: string, updates: Partial<User>) => void;
  // Sessions & Attendance
  createSession: (classId: string, createdBy: string) => Session;
  updateAttendance: (
    sessionId: string,
    studentId: string,
    status: AttendanceStatus,
    markedBy: string,
    tenantId: string
  ) => void;
  // Helpers
  getClassesByTenant: (tenantId: string) => Class[];
  getStudentsByTenant: (tenantId: string) => Student[];
  getTeachersByTenant: (tenantId: string) => User[];
  getClassesByTeacher: (teacherId: string) => Class[];
  getStudentsByClass: (classId: string) => Student[];
  getEnrolmentsByClass: (classId: string) => ClassEnrolment[];
  getSessionsByClass: (classId: string) => Session[];
  getRecordsBySession: (sessionId: string) => AttendanceRecord[];
  getUserById: (id: string) => User | undefined;
  getTodaySession: (classId: string) => Session | undefined;
}

type Store = StoreState & StoreActions;

const StoreContext = createContext<Store | null>(null);

let nextId = 100;
function genId(prefix: string) {
  return `${prefix}${nextId++}`;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StoreState>({
    tenants: initialTenants,
    users: [...initialUsers],
    students: [...initialStudents],
    classes: [...initialClasses],
    enrolments: [...initialEnrolments],
    sessions: [...initialSessions],
    attendanceRecords: [...initialRecords],
    auditLog: [...initialAuditLog],
  });

  const addClass = useCallback((cls: Omit<Class, "id">): Class => {
    const newClass = { ...cls, id: genId("c") };
    setState((s) => ({ ...s, classes: [...s.classes, newClass] }));
    return newClass;
  }, []);

  const updateClass = useCallback((id: string, updates: Partial<Class>) => {
    setState((s) => ({
      ...s,
      classes: s.classes.map((c) => (c.id === id ? { ...c, ...updates } : c)),
    }));
  }, []);

  const addStudent = useCallback((student: Omit<Student, "id">): Student => {
    const newStudent = { ...student, id: genId("s") };
    setState((s) => ({ ...s, students: [...s.students, newStudent] }));
    return newStudent;
  }, []);

  const updateStudent = useCallback((id: string, updates: Partial<Student>) => {
    setState((s) => ({
      ...s,
      students: s.students.map((st) =>
        st.id === id ? { ...st, ...updates } : st
      ),
    }));
  }, []);

  const enrollStudent = useCallback((classId: string, studentId: string) => {
    setState((s) => {
      const exists = s.enrolments.some(
        (e) => e.classId === classId && e.studentId === studentId
      );
      if (exists) return s;
      return {
        ...s,
        enrolments: [...s.enrolments, { classId, studentId }],
      };
    });
  }, []);

  const unenrolStudent = useCallback((classId: string, studentId: string) => {
    setState((s) => ({
      ...s,
      enrolments: s.enrolments.filter(
        (e) => !(e.classId === classId && e.studentId === studentId)
      ),
    }));
  }, []);

  const addUser = useCallback((user: Omit<User, "id">): User => {
    const newUser = { ...user, id: genId("u") };
    setState((s) => ({ ...s, users: [...s.users, newUser] }));
    return newUser;
  }, []);

  const updateUser = useCallback((id: string, updates: Partial<User>) => {
    setState((s) => ({
      ...s,
      users: s.users.map((u) => (u.id === id ? { ...u, ...updates } : u)),
    }));
  }, []);

  const createSession = useCallback(
    (classId: string, createdBy: string): Session => {
      const today = new Date().toISOString().split("T")[0];
      const newSession: Session = {
        id: genId("sess"),
        classId,
        date: today,
        createdBy,
        createdAt: new Date().toISOString(),
      };
      setState((s) => ({ ...s, sessions: [...s.sessions, newSession] }));
      return newSession;
    },
    []
  );

  const updateAttendance = useCallback(
    (
      sessionId: string,
      studentId: string,
      status: AttendanceStatus,
      markedBy: string,
      tenantId: string
    ) => {
      setState((s) => {
        const existing = s.attendanceRecords.find(
          (r) => r.sessionId === sessionId && r.studentId === studentId
        );
        const now = new Date().toISOString();

        let newRecords: AttendanceRecord[];
        let newAudit = [...s.auditLog];

        if (existing) {
          // Update existing
          newAudit.push({
            id: genId("al"),
            tenantId,
            entityType: "attendance",
            entityId: existing.id,
            oldValue: existing.status,
            newValue: status,
            changedBy: markedBy,
            changedAt: now,
          });
          newRecords = s.attendanceRecords.map((r) =>
            r.id === existing.id
              ? { ...r, status, markedBy, markedAt: now }
              : r
          );
        } else {
          // Create new
          const newRecord: AttendanceRecord = {
            id: genId("ar"),
            sessionId,
            studentId,
            status,
            markedBy,
            markedAt: now,
          };
          newAudit.push({
            id: genId("al"),
            tenantId,
            entityType: "attendance",
            entityId: newRecord.id,
            oldValue: null,
            newValue: status,
            changedBy: markedBy,
            changedAt: now,
          });
          newRecords = [...s.attendanceRecords, newRecord];
        }

        return { ...s, attendanceRecords: newRecords, auditLog: newAudit };
      });
    },
    []
  );

  const getClassesByTenant = useCallback(
    (tenantId: string) => state.classes.filter((c) => c.tenantId === tenantId),
    [state.classes]
  );

  const getStudentsByTenant = useCallback(
    (tenantId: string) => state.students.filter((s) => s.tenantId === tenantId),
    [state.students]
  );

  const getTeachersByTenant = useCallback(
    (tenantId: string) =>
      state.users.filter((u) => u.tenantId === tenantId && u.role === "teacher"),
    [state.users]
  );

  const getClassesByTeacher = useCallback(
    (teacherId: string) =>
      state.classes.filter((c) => c.teacherIds.includes(teacherId)),
    [state.classes]
  );

  const getStudentsByClass = useCallback(
    (classId: string) => {
      const studentIds = state.enrolments
        .filter((e) => e.classId === classId)
        .map((e) => e.studentId);
      return state.students.filter((s) => studentIds.includes(s.id));
    },
    [state.enrolments, state.students]
  );

  const getEnrolmentsByClass = useCallback(
    (classId: string) => state.enrolments.filter((e) => e.classId === classId),
    [state.enrolments]
  );

  const getSessionsByClass = useCallback(
    (classId: string) =>
      state.sessions
        .filter((s) => s.classId === classId)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [state.sessions]
  );

  const getRecordsBySession = useCallback(
    (sessionId: string) =>
      state.attendanceRecords.filter((r) => r.sessionId === sessionId),
    [state.attendanceRecords]
  );

  const getUserById = useCallback(
    (id: string) => state.users.find((u) => u.id === id),
    [state.users]
  );

  const getTodaySession = useCallback(
    (classId: string) => {
      const today = new Date().toISOString().split("T")[0];
      return state.sessions.find(
        (s) => s.classId === classId && s.date === today
      );
    },
    [state.sessions]
  );

  const store: Store = {
    ...state,
    addClass,
    updateClass,
    addStudent,
    updateStudent,
    enrollStudent,
    unenrolStudent,
    addUser,
    updateUser,
    createSession,
    updateAttendance,
    getClassesByTenant,
    getStudentsByTenant,
    getTeachersByTenant,
    getClassesByTeacher,
    getStudentsByClass,
    getEnrolmentsByClass,
    getSessionsByClass,
    getRecordsBySession,
    getUserById,
    getTodaySession,
  };

  return (
    <StoreContext.Provider value={store}>{children}</StoreContext.Provider>
  );
}

export function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
