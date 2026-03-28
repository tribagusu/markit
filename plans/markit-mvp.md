# Plan: MarkIt MVP

> Source PRD: MarkIt PRD v1.0 — NextClick Technologies, March 2026

## Architectural decisions

- **Framework**: Next.js (App Router) with TypeScript
- **Styling**: Tailwind CSS
- **Data layer**: Stateless — in-memory mock data via a shared data module (`lib/mock-data.ts`). No database or Supabase in this phase. Data resets on page reload.
- **Multi-tenancy**: Subdomain-based routing via Next.js middleware. Tenant resolved from subdomain → looked up in a hardcoded tenant list.
- **Auth**: Mock auth — no real authentication. A simple role-picker (admin/teacher) stored in a cookie or URL param. Role determines which views are accessible.
- **Routes**:
  - `/` — dashboard (admin) or class list (teacher)
  - `/login` — mock login / role picker
  - `/classes` — class list
  - `/classes/[classId]` — class detail (roster, attendance)
  - `/classes/[classId]/attendance` — mark attendance for today
  - `/classes/[classId]/attendance/[sessionId]` — view/edit past session
  - `/students` — student list (admin)
  - `/students/[studentId]` — student detail
  - `/teachers` — teacher list (admin)
  - `/reports` — attendance reports (admin)
  - `/audit` — audit log (admin)
- **Key models** (TypeScript types):
  - `Tenant` — id, slug, name
  - `User` — id, tenantId, name, email, role (admin | teacher)
  - `Student` — id, tenantId, name, email?, status (active | inactive)
  - `Class` — id, tenantId, name, description?, teacherIds, status (active | archived)
  - `ClassEnrolment` — classId, studentId
  - `Session` — id, classId, date, createdBy
  - `AttendanceRecord` — id, sessionId, studentId, status (present | absent | late | excused), markedBy, markedAt
  - `AuditLogEntry` — id, tenantId, recordId, oldValue, newValue, changedBy, changedAt
- **Attendance statuses**: Fixed enum — present, absent, late, excused

---

## Phase 1: Project Scaffold & Tenant Routing

**User stories**: 31, 33

### What to build

Initialize the Next.js project with App Router and Tailwind. Create the middleware that extracts the subdomain from the request, looks it up in a hardcoded tenant list, and injects the tenant context. Unknown subdomains get a "College not found" page. Define the core TypeScript types and the mock data module with 2–3 sample tenants.

### Acceptance criteria

- [ ] Next.js App Router project runs locally with Tailwind configured
- [ ] Middleware extracts subdomain and resolves to a tenant from mock data
- [ ] Unknown subdomains render a "College not found" error page
- [ ] Tenant context (id, name, slug) is available to all pages via a shared mechanism (e.g. header, context, or server-side prop)
- [ ] Core TypeScript types are defined for all models
- [ ] Mock data module contains 2+ tenants with sample classes, students, and teachers
- [ ] `localhost` or a fallback subdomain routes to a default tenant for local dev

---

## Phase 2: Mock Auth & Role-Based Layout

**User stories**: 1, 18

### What to build

A mock login page where the user picks a role (admin or teacher) and optionally selects a teacher identity from the mock data. Store the selection in a cookie. Build the app shell layout with role-based navigation: admins see links to classes, students, teachers, reports, and audit; teachers see only their assigned classes. Add a logout action that clears the cookie.

### Acceptance criteria

- [ ] `/login` page lets user pick admin or teacher role
- [ ] Teacher role shows a dropdown to select which teacher identity to use
- [ ] Role selection persists in a cookie across page loads
- [ ] Unauthenticated users are redirected to `/login`
- [ ] App shell layout renders role-appropriate navigation sidebar/header
- [ ] Admin nav: Dashboard, Classes, Students, Teachers, Reports, Audit
- [ ] Teacher nav: My Classes
- [ ] Logout clears the cookie and redirects to `/login`

---

## Phase 3: Class & Student Management (Admin)

**User stories**: 3, 4, 7, 9, 11, 12

### What to build

Admin pages to manage classes and students using mock data. Class list page, create/edit class form (name, description, assign teacher). Student list page, add/edit student form (name, email, enrolment status). Ability to add/remove students from a class roster. Teacher list page showing each teacher and their assigned classes. All mutations operate on in-memory state (lost on reload).

### Acceptance criteria

- [ ] `/classes` lists all classes for the tenant with name, teacher, and student count
- [ ] Admin can create a new class with name, description, and assigned teacher
- [ ] Admin can edit a class's name, description, and teacher assignment
- [ ] `/students` lists all students with name, email, and status
- [ ] Admin can add a new student (name, email, enrolment status)
- [ ] Admin can edit student details
- [ ] Admin can remove a student from a class roster
- [ ] `/teachers` lists all teachers with their assigned classes
- [ ] Only admin role can access these pages; teacher role is redirected

---

## Phase 4: Attendance Marking (Teacher Core Flow)

**User stories**: 19, 20, 21, 22, 23, 24, 26

### What to build

The core attendance workflow. Teacher lands on their class list (only assigned classes). Selecting a class for today shows the student roster with tap-to-toggle status buttons (Present / Absent / Late / Excused), colour-coded. A "Mark All Present" button sets all students to present. A "Submit" action saves the session and shows a confirmation message. A session is created automatically when the teacher opens attendance for a class on a new day.

### Acceptance criteria

- [ ] Teacher's `/` page lists only their assigned classes
- [ ] Selecting a class shows today's student roster
- [ ] Each student row has tap-to-toggle status: Present (green), Absent (red), Late (yellow), Excused (blue)
- [ ] "Mark All Present" button sets every student to present in one action
- [ ] "Submit Attendance" saves the session and shows a success confirmation
- [ ] A new session is created automatically for today if one doesn't exist
- [ ] Default status for all students is present when a new session is created
- [ ] The UI is optimised for quick tapping on mobile-width screens

---

## Phase 5: Same-Day Edit & Attendance History

**User stories**: 25, 27

### What to build

After submitting attendance, a teacher can return to today's session and edit statuses (same-day edit window). Past sessions (not today) are displayed as read-only. Add a session history list for each class showing past dates with summary counts.

### Acceptance criteria

- [ ] Teacher can re-open today's session and change attendance statuses
- [ ] Editing today's session updates the existing records (not creates duplicates)
- [ ] Past sessions (before today) are visible but statuses are not editable
- [ ] Each class shows a list of past sessions with date and summary (e.g. "18 present, 2 absent")
- [ ] Clicking a past session shows the full attendance record (read-only)

---

## Phase 6: Dashboard & Reporting

**User stories**: 2, 14, 15, 16, 17

### What to build

Admin dashboard showing today's attendance across all classes at a glance. Reporting page with attendance percentage per student, filterable by class and date range. Per-class session summary table. CSV export of filtered attendance data.

### Acceptance criteria

- [ ] Admin `/` dashboard shows today's attendance summary per class (present/absent/late/excused counts)
- [ ] `/reports` page shows attendance percentage per student across all classes
- [ ] Reports are filterable by class and date range
- [ ] Per-class view shows a table of sessions with total present, absent, late, excused per session
- [ ] "Export CSV" button downloads the currently filtered data as a `.csv` file
- [ ] CSV includes columns: student name, class, date, status
- [ ] Only admin role can access dashboard and reports

---

## Phase 7: Teacher Invite & CSV Import

**User stories**: 5, 6, 8, 13

### What to build

Admin UI to invite a teacher by email (mock — no actual email sent, just adds to mock data). Admin UI to deactivate a teacher account. CSV import for students: file upload, validation, preview with errors highlighted, and commit action that adds valid rows to mock data.

### Acceptance criteria

- [ ] Admin can enter a teacher's email to "invite" them (adds a new teacher to mock data with a pending status)
- [ ] Admin can deactivate a teacher (visual indicator, teacher can no longer appear in role picker)
- [ ] CSV upload accepts a `.csv` file with columns: `first_name`, `last_name`, optional `email`, `student_id`
- [ ] Upload shows a preview table with validation: missing required fields highlighted in red
- [ ] Invalid rows are skippable; valid rows can be committed
- [ ] Committed rows are added to the student list and optionally enrolled in a selected class

---

## Phase 8: Audit Log & Class Archive

**User stories**: 10, 28, 29, 30

### What to build

Append-only audit log that records every attendance change with old value, new value, who changed it, and when. Admin UI to view the audit log filtered by class or student. Class archive toggle that removes a class from active views but preserves its data in history.

### Acceptance criteria

- [ ] Every attendance status change appends an entry to the audit log (in-memory)
- [ ] Audit log entries include: record ID, old status, new status, changed by, timestamp
- [ ] `/audit` page shows the audit log in reverse-chronological order
- [ ] Audit log is filterable by class
- [ ] Admin can archive a class — it disappears from active class lists
- [ ] Archived classes and their attendance history remain accessible via a separate "Archived" filter
- [ ] Audit log entries cannot be edited or deleted (append-only in code)
