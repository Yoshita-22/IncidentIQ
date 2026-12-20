# IncidentIQ

IncidentIQ is a full-stack (MERN) incident management platform that helps software engineering teams **report, track, assign, investigate, and resolve technical incidents** from one centralized place.

It replaces scattered emails, chat threads, and spreadsheets with a role-based workflow:

**Report → Assign → Investigate → Resolve → Review**

---

## The Problem It Solves

When a production issue happens — for example, a payment API suddenly returning HTTP 500 errors — teams need to answer quickly:

- What broke, and which service is affected?
- How severe is it?
- Who owns the fix?
- What has been tried so far?
- Is it resolved, and how was it fixed?
- How long are incidents taking to resolve overall?

Without a central system, this information gets lost across messages and spreadsheets. IncidentIQ provides:

- A single source of truth for every incident
- Clear ownership through engineer assignment
- Controlled lifecycle tracking: `Open → Investigating → Resolved`
- An activity timeline and investigation notes for auditability
- Role-based access so Admin, Team Lead, and Engineer each see and do only what they should
- Dashboard and analytics for incident volume, severity, and resolution performance

---

## Roles & Permissions

| Capability | Admin | Team Lead | Engineer |
|---|---:|---:|---:|
| View all incidents | Yes | Yes | Assigned or reported only |
| Report an incident | Yes | Yes | Yes (unassigned, reporter = self) |
| Assign / reassign an Engineer | Yes | Yes | No |
| Edit incident details (title, description, service) | Yes | Yes | No |
| Change severity | Yes | Yes | No |
| Start investigating (`Open → Investigating`) | Yes | Yes | Assigned incidents only |
| Add investigation notes | Yes | Yes | Assigned incidents only |
| Mark resolved with resolution notes | Yes | Yes | Assigned incidents only |
| Delete an incident | Yes | No | No |
| Dashboard & Analytics | Yes | No | No |

Enforcement exists in both the React UI and the Express API. Unauthorized API actions return `403`; unauthenticated requests return `401`.

---

## Features Implemented

### Authentication & Access Control
- Email/password login with JWT Bearer authentication (bcrypt-hashed passwords)
- Session restoration via `/api/auth/me`
- Protected routes and role-gated pages
- Mid-session expiry handling: a `401` clears the session and redirects to `/login` with **"Session expired. Please sign in again."**
- Non-Admin users visiting `/dashboard` or `/analytics` are redirected to `/incidents` with a toast: **"You do not have access to that page"**
- 404 Not Found page with a home link per role

### Incident List
- Role-scoped incident list (newest first by default)
- **Search** by incident title **or affected service/API name** (case-insensitive, multi-word searches supported)
- **Filters:** status, severity, and assignee (assignee filter available to Admin/Team Lead)
- **Sorting:** newest, oldest, or severity
- Filter state is synced with URL query parameters:
  `?q=&status=&severity=&assignee=&sort=&page=`
- Removable active filter chips and "Clear all"
- **Client-side pagination:** 10 incidents per page, with Previous/Next and page numbers; filters reset to page 1
- Loading skeletons, error state with Retry, and empty states:
  - `No incidents yet`
  - `No incidents match these filters`

### Report Incident
- Form with required validation: Title, Description, Affected service, Severity
- Admin and Team Lead can assign an Engineer during creation
- Engineers create unassigned incidents with themselves as reporter
- Success toast **"Incident reported"** and redirect to the new incident detail page

### Incident Detail
- Severity, status, and age pills/badges plus reporter, assignee, service, created date
- Role-gated action bar:
  - **Start Investigating** (`Open → Investigating`)
  - **Mark Resolved** with required resolution notes
  - **Edit details** dialog (Title, Description, Affected service)
  - Inline **Severity** and **Assignee** selectors for Admin/Team Lead
  - **Delete** confirmation dialog for Admin only
- Investigation notes composer for Admin, Team Lead, and assigned Engineer on unresolved incidents
- Resolution notes card shown for resolved incidents
- Activity timeline (oldest first) recording creation, assignment, severity changes, status changes, edits, notes, and resolution
- Loading skeletons and error state with Retry

### Dashboard (Admin only)
- KPI cards: **Total, Open, Investigating, Resolved**
- **Severity breakdown** with colored bars, counts, and percentages
- **Recent incidents** list showing the 5 newest incidents with links, severity/status pills, assignee, and relative time

### Analytics (Admin only)
- **MTTR (Mean Time To Resolve)** — shows `—` and "No resolved incidents yet" when there is no resolved data
- **Resolved vs Unresolved** donut chart with percentage and legend
- **Severity distribution** bars with counts and percentages
- Safe rendering with zero incidents (no `NaN` or `undefined`)

### UI / UX
- Light SaaS interface: `slate-100` canvas, white cards, `indigo-600` primary, Segoe UI system font
- Responsive layout with desktop sidebar and mobile navigation drawer
- Account dropdown with sign out
- Accessible Radix UI primitives for Dialog, Select, Dropdown Menu, and Toast
- Text-labeled severity/status pills
- Action feedback through success/error toasts

---

## Screenshots

### Shared — Sign In

<img src="screenshots/01-sign-in.png" alt="IncidentIQ sign-in screen" width="420" />

One sign-in screen for every role. The demo account buttons fill in Admin, Team Lead, or Engineer credentials.

### Admin — Asha Rao

Admin has full access: Dashboard, Analytics, every incident, and complete lifecycle control including delete.

**Dashboard** — total, open, investigating, and resolved counts, plus severity breakdown and recent incidents.

<img src="screenshots/02-admin-dashboard.png" alt="Admin dashboard" width="720" />

**Analytics** — average time to resolution (MTTR), resolved vs unresolved ratio, and severity distribution.

<img src="screenshots/03-admin-analytics.png" alt="Admin analytics" width="720" />

**Incidents** — search by title or service, then filter by status, severity, assignee, and sort order.

<img src="screenshots/04-admin-incidents.png" alt="Admin incidents list" width="720" />

**Pagination** — ten incidents per page with page numbers and the visible range.

<img src="screenshots/05-admin-incidents-pagination.png" alt="Admin incident pagination" width="720" />

**Report incident** — capture title, description, severity, affected service, and an optional assignee.

<img src="screenshots/06-report-incident.png" alt="Report incident form" width="600" />

**Incident detail** — edit details, change severity, assign an engineer, start investigating, resolve, delete, and post notes.

<img src="screenshots/07-admin-incident-detail.png" alt="Admin incident detail" width="720" />

**Activity timeline** — a readable audit trail of who reported, assigned, changed status, or added notes.

<img src="screenshots/08-admin-incident-activity.png" alt="Incident activity timeline" width="720" />

### Team Lead — Vikram Shah

Team Lead can edit, reassign, change severity, resolve, and add notes, but cannot delete incidents and does not see Dashboard or Analytics.

<img src="screenshots/09-team-lead-incident-detail.png" alt="Team Lead incident detail" width="720" />

### Engineer — Priya Nair / Rahul Mehta

Engineers see only incidents they reported or are assigned to, and act only on assigned incidents.

**Incident list** — sidebar limited to Incidents, with search, status, severity, and sort filters.

<img src="screenshots/10-engineer-incidents.png" alt="Engineer incidents list" width="720" />

**Read-only detail** — an engineer viewing an incident assigned to someone else sees the description and activity, without action controls.

<img src="screenshots/11-engineer-readonly-incident.png" alt="Engineer read-only incident detail" width="720" />

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 8, React Router 7, Axios |
| Styling | Tailwind CSS v4, clsx |
| UI primitives | Radix UI (Dialog, Select, Dropdown Menu, Toast), lucide-react |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose 9 |
| Auth | JSON Web Tokens (`jsonwebtoken`), `bcryptjs` |
| Testing | Vitest, Supertest, Testing Library, jsdom, user-event |

---

## Project Structure

```text
IncidentIQ/
├── PROJECT.md
├── README.md
├── package.json                 # Root scripts (dev, build, test, seed)
├── screenshots/                 # README screenshots grouped by role
├── client/                      # React + Vite SPA
│   ├── vite.config.js           # Dev proxy /api → localhost:5000 + Vitest config
│   └── src/
│       ├── App.jsx              # Providers + route table
│       ├── api/                 # Axios client + auth/users/incidents APIs
│       ├── auth/                # AuthContext, ProtectedRoute, permission helpers
│       ├── components/
│       │   ├── analytics/       # KpiCard, SeverityBars, ResolutionDonut
│       │   ├── incidents/       # Pills, filters, table, pagination, timeline, dialogs
│       │   ├── layout/          # AppShell, Sidebar, Topbar
│       │   └── ui/              # Button, Badge, Card, Input, Select, Dialog, Toast, etc.
│       ├── lib/                 # Constants, formatting, stats, filter + pagination helpers
│       ├── pages/               # Login, Incidents, New Incident, Detail, Dashboard, Analytics, 404
│       └── test/                # Test setup and render helper
└── server/                      # Express REST API
    ├── .env.example
    └── src/
        ├── index.js             # Loads env, connects MongoDB, starts server
        ├── app.js               # Express app, middleware, routes, error handling
        ├── seed.js / seedCli.js # Demo data seeding
        ├── models/              # User, Incident, ActivityLog
        ├── controllers/         # Auth, user, incident handlers
        ├── routes/              # /api/auth, /api/users, /api/incidents
        ├── middleware/          # requireAuth, requireRole
        ├── utils/               # JWT, serializers, permissions
        └── test/                # Vitest + Supertest suites and factories

## Setup & Installation

**Prerequisites:** Node.js 18+, npm, MongoDB running locally.

1. Install dependencies from the project root:

   ```bash
   npm run install:all
   ```
## Environment Setup

2. Create `server/.env` from `server/.env.example` and configure the following variables:

   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/incidentiq
   CLIENT_URL=http://localhost:5173
   JWT_SECRET=change-this-secret-in-production
   JWT_EXPIRES_IN=1d
   ```
2. Seed demo data (optional):
```
npm --prefix server run seed
```

Note: This resets the database and creates the demo users and incidents listed below.
Run the Application
Start the backend and frontend together:
```
npm run dev
```

Service	URL
```
Frontend	http://localhost:5173
Backend API	http://localhost:5000/api
```
Demo Accounts
Available after seeding. All accounts use the password password123.

| Role | Name | Email | Password |
|---|---|---|---|
| Admin | Asha Rao | `admin@incidentiq.dev` | `password123` |
| Team Lead | Vikram Shah | `lead@incidentiq.dev` | `password123` |
| Engineer | Rahul Mehta | `engineer@incidentiq.dev` | `password123` |
| Engineer | Priya Nair | `engineer2@incidentiq.dev` | `password123` |
## Testing

Run the full test suite from the project root:

```bash
npm test
```
## Test Coverage

- Authentication, JWT handling, and session expiry
- Role-based access for Admin, Team Lead, and Engineer
- Incident creation, assignment, lifecycle, notes, resolution, and deletion
- Validation and rejected unauthorized actions
- Search, filters, sorting, URL state, and pagination
- Routing, protected pages, dashboard, and analytics
- Dialogs, toasts, and error/empty states

**Note:** Server tests use a separate `incidentiq_test` database, so the application database is never modified.

MongoDB must be running before executing the tests.


## AI Development Experience — Code0

I used the **Code0 VS Code extension** throughout development to understand the codebase, debug issues, refactor code, and design tests. Below are the main activities where I used it.

### 1. Application Understanding

- **Task:** Understand the project architecture, folder structure, component relationships, API flows, and role-based workflows.
- **How Code0 helped:** It helped map how the React client and Express API connect — from `LoginPage` and `AuthContext` through `/api/auth/login`, JWT handling, protected routes, and role-gated UI. It also explained how the Express `routes → controllers → models` flow works and which endpoints are available to Admin, Team Lead, and Engineer users.
- **What I independently verified:** I read the relevant files, started the application, signed in with each demo role, and confirmed the API calls, routes, and visible permissions matched the intended workflow.
- **Outcome:** I had a clear architecture map of the application and could explain how authentication, authorization, incident lifecycle, and analytics work together.

### 2. Debugging & Refactoring — Incident Search and Filter State

- **Task:** Fix an issue where typing spaces in the incident search box was not working correctly, and extend search to include the affected service/API name.
- **How Code0 helped:** It helped trace the issue to the URL-synced filter state, where the search query was being trimmed when read back from URL parameters. It also suggested updating the search logic to match both `title` and `service` fields and keeping raw search text while ignoring blank queries.
- **What I independently verified:** I reproduced the problem before fixing it, reviewed the updated filter logic, added regression tests for multi-word searches and service-name search, and tested searching terms like `orders api` in the UI.
- **Outcome:** Search now preserves spaces, matches both incident title and affected service, and does not create filter chips for blank searches.

### 3. Refactoring — URL-Synced Pagination

- **Task:** Add pagination to the incidents page without breaking existing filters, sorting, or search.
- **How Code0 helped:** It suggested keeping pagination logic in reusable helpers (`parsePage`, `paginate`, `PAGE_SIZE = 10`) and adding a separate `Pagination` component. It also highlighted edge cases such as invalid page numbers, out-of-range pages, and resetting to page 1 when filters change.
- **What I independently verified:** I reviewed the helper functions, added tests for page parsing, slicing, boundary ranges, and navigation, and manually checked page changes with more than 10 incidents.
- **Outcome:** Incidents are paginated at 10 per page with Previous/Next and page-number controls, while search and filters remain synced in the URL and reset pagination when changed.

### 4. Testing & Validation

- **Task:** Design and validate tests for authentication, JWT handling, role-based access control, incident lifecycle, API validation, and unauthorized access.
- **How Code0 helped:** It suggested test scenarios and edge cases, including invalid or missing tokens, `401` and `403` responses, role-scoped incident visibility, invalid status transitions, required resolution notes, Admin-only deletion, and client-side permission checks. It also helped structure API tests with Vitest + Supertest and UI tests with Vitest + Testing Library.
- **What I independently verified:** I reviewed the assertions in each test rather than relying only on passing results, ran the server and client suites separately and together, and confirmed the expected status codes and UI behavior for restricted actions.
- **Outcome:** All automated tests pass and the production client build succeeds.


