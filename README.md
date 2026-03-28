# MarkIt

Attendance tracking web app for small Australian colleges. Built with Next.js 16, TypeScript, and Tailwind CSS v4.

## Features

- **Multi-tenant** — subdomain-based routing isolates each college's data
- **Role-based access** — admin and teacher roles with different views and permissions
- **Attendance marking** — tap-to-toggle statuses (present, absent, late, excused) with "Mark All Present"
- **Same-day editing** — teachers can re-open and edit today's session; past sessions are read-only
- **Class management** — create/edit classes, assign teachers, manage student rosters
- **Student management** — add/edit students, CSV bulk import with validation and error preview
- **Teacher management** — invite teachers, activate/deactivate accounts
- **Reports** — per-student attendance percentages, per-class session summaries, date/class filters, CSV export
- **Audit log** — append-only log of all attendance changes, filterable by class
- **Class archiving** — archive classes to hide from active views while preserving history

## Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org) (App Router, React 19)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **ORM**: Prisma 7 (PostgreSQL)
- **Font**: Plus Jakarta Sans

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL (optional — the app runs with in-memory mock data by default)

### Install & Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

### Subdomain Routing (Local Development)

The app uses subdomain-based multi-tenancy. To test locally, add entries to `/etc/hosts`:

```
127.0.0.1  greenhill.localhost
127.0.0.1  bayview.localhost
127.0.0.1  demo.localhost
```

Then visit `http://greenhill.localhost:3000`, `http://bayview.localhost:3000`, etc. Visiting `localhost:3000` directly falls back to the demo tenant.

### Database Setup (Optional)

The app ships with in-memory mock data and works without a database. To connect a real PostgreSQL database:

1. Copy the `.env` file and set your `DATABASE_URL`:

   ```
   DATABASE_URL="postgresql://user:password@localhost:5432/markit?schema=public"
   ```

2. Generate the Prisma client and run migrations:

   ```bash
   npm run db:generate
   npm run db:migrate
   ```

3. Seed the database:

   ```bash
   npm run db:seed
   ```

### Available Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run db:generate` | Generate Prisma client |
| `npm run db:migrate` | Run database migrations |
| `npm run db:migrate:create` | Create a migration without applying |
| `npm run db:migrate:deploy` | Deploy migrations to production |
| `npm run db:push` | Push schema changes directly (no migration) |
| `npm run db:studio` | Open Prisma Studio GUI |
| `npm run db:seed` | Seed the database |

## Project Structure

```
src/
  app/
    (authenticated)/      # Protected routes (requires login)
      classes/            # Class list, detail, attendance marking
      students/           # Student management + CSV import
      teachers/           # Teacher management
      reports/            # Attendance reports + CSV export
      audit/              # Audit log viewer
    login/                # Mock auth role picker
    not-found-tenant/     # Unknown subdomain error page
  components/
    sidebar.tsx           # Role-based navigation sidebar
    authenticated-shell.tsx
  lib/
    mock-data.ts          # In-memory sample data
    store.tsx             # React context with CRUD operations
    types.ts              # TypeScript type definitions
    auth.ts               # Cookie-based auth utilities
    tenant.ts             # Tenant resolution from headers
    db.ts                 # Prisma client singleton
    use-auth.ts           # Client-side auth hook
  middleware.ts           # Subdomain routing + auth redirect
prisma/
  schema.prisma           # Database schema (all models)
  seed.ts                 # Database seed script
```

## Data Models

**Tenant** — college/school instance
**User** — admin or teacher account
**Student** — student record
**Class** — class with assigned teachers and enrolled students
**Session** — one attendance session per class per day
**AttendanceRecord** — per-student status for a session
**AuditLogEntry** — immutable log of attendance changes

## Mock Data

Three sample tenants are included:

| Tenant | Slug | Users |
|---|---|---|
| Greenhill College | `greenhill` | 3 (1 admin, 2 teachers) |
| Bayview Academy | `bayview` | 2 (1 admin, 1 teacher) |
| Demo College | `demo` | 2 (1 admin, 1 teacher) |

## License

Private
