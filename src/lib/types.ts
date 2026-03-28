export type AttendanceStatus = "present" | "absent" | "late" | "excused";
export type UserRole = "admin" | "teacher";
export type EnrolmentStatus = "active" | "inactive";
export type ClassStatus = "active" | "archived";

export interface Tenant {
  id: string;
  slug: string;
  name: string;
}

export interface User {
  id: string;
  tenantId: string;
  name: string;
  email: string;
  role: UserRole;
  active: boolean;
}

export interface Student {
  id: string;
  tenantId: string;
  firstName: string;
  lastName: string;
  email?: string;
  status: EnrolmentStatus;
}

export interface Class {
  id: string;
  tenantId: string;
  name: string;
  description?: string;
  teacherIds: string[];
  status: ClassStatus;
}

export interface ClassEnrolment {
  classId: string;
  studentId: string;
}

export interface Session {
  id: string;
  classId: string;
  date: string; // ISO date string YYYY-MM-DD
  createdBy: string;
  createdAt: string;
}

export interface AttendanceRecord {
  id: string;
  sessionId: string;
  studentId: string;
  status: AttendanceStatus;
  markedBy: string;
  markedAt: string;
}

export interface AuditLogEntry {
  id: string;
  tenantId: string;
  entityType: "attendance";
  entityId: string;
  oldValue: string | null;
  newValue: string;
  changedBy: string;
  changedAt: string;
}

export interface AuthState {
  role: UserRole;
  userId: string;
  userName: string;
  tenantId: string;
}
