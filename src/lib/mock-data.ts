import {
  Tenant,
  User,
  Student,
  Class,
  ClassEnrolment,
  Session,
  AttendanceRecord,
  AuditLogEntry,
} from "./types";

// ── Tenants ──────────────────────────────────────────────

export const tenants: Tenant[] = [
  { id: "t1", slug: "greenhill", name: "Greenhill College" },
  { id: "t2", slug: "bayview", name: "Bayview Academy" },
  { id: "t3", slug: "demo", name: "Demo College" },
];

// ── Users ────────────────────────────────────────────────

export const users: User[] = [
  // Greenhill
  {
    id: "u1",
    tenantId: "t1",
    name: "Sarah Chen",
    email: "sarah@greenhill.edu.au",
    role: "admin",
    active: true,
  },
  {
    id: "u2",
    tenantId: "t1",
    name: "James Wilson",
    email: "james@greenhill.edu.au",
    role: "teacher",
    active: true,
  },
  {
    id: "u3",
    tenantId: "t1",
    name: "Maria Garcia",
    email: "maria@greenhill.edu.au",
    role: "teacher",
    active: true,
  },
  // Bayview
  {
    id: "u4",
    tenantId: "t2",
    name: "David Kim",
    email: "david@bayview.edu.au",
    role: "admin",
    active: true,
  },
  {
    id: "u5",
    tenantId: "t2",
    name: "Lisa Park",
    email: "lisa@bayview.edu.au",
    role: "teacher",
    active: true,
  },
  // Demo
  {
    id: "u6",
    tenantId: "t3",
    name: "Admin User",
    email: "admin@demo.markit.app",
    role: "admin",
    active: true,
  },
  {
    id: "u7",
    tenantId: "t3",
    name: "Teacher Demo",
    email: "teacher@demo.markit.app",
    role: "teacher",
    active: true,
  },
];

// ── Students ─────────────────────────────────────────────

export const students: Student[] = [
  // Greenhill students
  { id: "s1", tenantId: "t1", firstName: "Liam", lastName: "Thompson", email: "liam.t@student.greenhill.edu.au", status: "active" },
  { id: "s2", tenantId: "t1", firstName: "Emma", lastName: "Nguyen", email: "emma.n@student.greenhill.edu.au", status: "active" },
  { id: "s3", tenantId: "t1", firstName: "Noah", lastName: "Patel", email: "noah.p@student.greenhill.edu.au", status: "active" },
  { id: "s4", tenantId: "t1", firstName: "Olivia", lastName: "Smith", email: "olivia.s@student.greenhill.edu.au", status: "active" },
  { id: "s5", tenantId: "t1", firstName: "Ethan", lastName: "Brown", status: "active" },
  { id: "s6", tenantId: "t1", firstName: "Ava", lastName: "Davis", status: "active" },
  { id: "s7", tenantId: "t1", firstName: "Lucas", lastName: "Martinez", email: "lucas.m@student.greenhill.edu.au", status: "active" },
  { id: "s8", tenantId: "t1", firstName: "Sophia", lastName: "Lee", status: "inactive" },
  // Bayview students
  { id: "s9", tenantId: "t2", firstName: "Mia", lastName: "Johnson", email: "mia.j@bayview.edu.au", status: "active" },
  { id: "s10", tenantId: "t2", firstName: "Jack", lastName: "Williams", status: "active" },
  { id: "s11", tenantId: "t2", firstName: "Charlotte", lastName: "Taylor", status: "active" },
  // Demo students
  { id: "s12", tenantId: "t3", firstName: "Alex", lastName: "Demo", email: "alex@demo.markit.app", status: "active" },
  { id: "s13", tenantId: "t3", firstName: "Jordan", lastName: "Sample", status: "active" },
  { id: "s14", tenantId: "t3", firstName: "Riley", lastName: "Test", status: "active" },
];

// ── Classes ──────────────────────────────────────────────

export const classes: Class[] = [
  // Greenhill
  { id: "c1", tenantId: "t1", name: "English 101 — Term 1", description: "Introductory English for first-year students", teacherIds: ["u2"], status: "active" },
  { id: "c2", tenantId: "t1", name: "Mathematics A", description: "Foundation mathematics", teacherIds: ["u3"], status: "active" },
  { id: "c3", tenantId: "t1", name: "Science Basics", description: "General science introduction", teacherIds: ["u2"], status: "active" },
  // Bayview
  { id: "c4", tenantId: "t2", name: "Art & Design", teacherIds: ["u5"], status: "active" },
  { id: "c5", tenantId: "t2", name: "Business Studies", teacherIds: ["u5"], status: "active" },
  // Demo
  { id: "c6", tenantId: "t3", name: "Demo Class 1", description: "A sample class for demonstration", teacherIds: ["u7"], status: "active" },
  { id: "c7", tenantId: "t3", name: "Demo Class 2", teacherIds: ["u7"], status: "active" },
];

// ── Enrolments ───────────────────────────────────────────

export const enrolments: ClassEnrolment[] = [
  // English 101
  { classId: "c1", studentId: "s1" },
  { classId: "c1", studentId: "s2" },
  { classId: "c1", studentId: "s3" },
  { classId: "c1", studentId: "s4" },
  { classId: "c1", studentId: "s5" },
  // Mathematics A
  { classId: "c2", studentId: "s1" },
  { classId: "c2", studentId: "s3" },
  { classId: "c2", studentId: "s6" },
  { classId: "c2", studentId: "s7" },
  // Science Basics
  { classId: "c3", studentId: "s2" },
  { classId: "c3", studentId: "s4" },
  { classId: "c3", studentId: "s5" },
  { classId: "c3", studentId: "s6" },
  { classId: "c3", studentId: "s7" },
  // Art & Design
  { classId: "c4", studentId: "s9" },
  { classId: "c4", studentId: "s10" },
  { classId: "c4", studentId: "s11" },
  // Business Studies
  { classId: "c5", studentId: "s9" },
  { classId: "c5", studentId: "s10" },
  // Demo classes
  { classId: "c6", studentId: "s12" },
  { classId: "c6", studentId: "s13" },
  { classId: "c6", studentId: "s14" },
  { classId: "c7", studentId: "s12" },
  { classId: "c7", studentId: "s14" },
];

// ── Sessions (pre-populated with some history) ───────────

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().split("T")[0];
}

export const sessions: Session[] = [
  { id: "sess1", classId: "c1", date: daysAgo(2), createdBy: "u2", createdAt: new Date(Date.now() - 2 * 86400000).toISOString() },
  { id: "sess2", classId: "c1", date: daysAgo(1), createdBy: "u2", createdAt: new Date(Date.now() - 86400000).toISOString() },
  { id: "sess3", classId: "c2", date: daysAgo(1), createdBy: "u3", createdAt: new Date(Date.now() - 86400000).toISOString() },
];

// ── Attendance Records ───────────────────────────────────

export const attendanceRecords: AttendanceRecord[] = [
  // Session 1 (English 101, 2 days ago)
  { id: "ar1", sessionId: "sess1", studentId: "s1", status: "present", markedBy: "u2", markedAt: new Date(Date.now() - 2 * 86400000).toISOString() },
  { id: "ar2", sessionId: "sess1", studentId: "s2", status: "present", markedBy: "u2", markedAt: new Date(Date.now() - 2 * 86400000).toISOString() },
  { id: "ar3", sessionId: "sess1", studentId: "s3", status: "absent", markedBy: "u2", markedAt: new Date(Date.now() - 2 * 86400000).toISOString() },
  { id: "ar4", sessionId: "sess1", studentId: "s4", status: "late", markedBy: "u2", markedAt: new Date(Date.now() - 2 * 86400000).toISOString() },
  { id: "ar5", sessionId: "sess1", studentId: "s5", status: "present", markedBy: "u2", markedAt: new Date(Date.now() - 2 * 86400000).toISOString() },
  // Session 2 (English 101, yesterday)
  { id: "ar6", sessionId: "sess2", studentId: "s1", status: "present", markedBy: "u2", markedAt: new Date(Date.now() - 86400000).toISOString() },
  { id: "ar7", sessionId: "sess2", studentId: "s2", status: "excused", markedBy: "u2", markedAt: new Date(Date.now() - 86400000).toISOString() },
  { id: "ar8", sessionId: "sess2", studentId: "s3", status: "present", markedBy: "u2", markedAt: new Date(Date.now() - 86400000).toISOString() },
  { id: "ar9", sessionId: "sess2", studentId: "s4", status: "present", markedBy: "u2", markedAt: new Date(Date.now() - 86400000).toISOString() },
  { id: "ar10", sessionId: "sess2", studentId: "s5", status: "absent", markedBy: "u2", markedAt: new Date(Date.now() - 86400000).toISOString() },
  // Session 3 (Math A, yesterday)
  { id: "ar11", sessionId: "sess3", studentId: "s1", status: "present", markedBy: "u3", markedAt: new Date(Date.now() - 86400000).toISOString() },
  { id: "ar12", sessionId: "sess3", studentId: "s3", status: "present", markedBy: "u3", markedAt: new Date(Date.now() - 86400000).toISOString() },
  { id: "ar13", sessionId: "sess3", studentId: "s6", status: "late", markedBy: "u3", markedAt: new Date(Date.now() - 86400000).toISOString() },
  { id: "ar14", sessionId: "sess3", studentId: "s7", status: "present", markedBy: "u3", markedAt: new Date(Date.now() - 86400000).toISOString() },
];

// ── Audit Log ────────────────────────────────────────────

export const auditLog: AuditLogEntry[] = [];

// ── Helper: look up tenant by slug ───────────────────────

export function getTenantBySlug(slug: string): Tenant | undefined {
  return tenants.find((t) => t.slug === slug);
}

export function getTenantById(id: string): Tenant | undefined {
  return tenants.find((t) => t.id === id);
}

export function getUsersByTenant(tenantId: string): User[] {
  return users.filter((u) => u.tenantId === tenantId);
}

export function getTeachersByTenant(tenantId: string): User[] {
  return users.filter((u) => u.tenantId === tenantId && u.role === "teacher");
}

export function getStudentsByTenant(tenantId: string): Student[] {
  return students.filter((s) => s.tenantId === tenantId);
}

export function getClassesByTenant(tenantId: string): Class[] {
  return classes.filter((c) => c.tenantId === tenantId);
}

export function getClassesByTeacher(teacherId: string): Class[] {
  return classes.filter((c) => c.teacherIds.includes(teacherId));
}

export function getStudentsByClass(classId: string): Student[] {
  const studentIds = enrolments
    .filter((e) => e.classId === classId)
    .map((e) => e.studentId);
  return students.filter((s) => studentIds.includes(s.id));
}
