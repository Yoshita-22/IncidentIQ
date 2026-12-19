# IncidentIQ — Project Overview

## 1. What is IncidentIQ?

IncidentIQ is a MERN-stack application that helps software engineering teams **report, manage, track, and resolve technical incidents** from one centralized dashboard.

### The problem it solves

Imagine an e-commerce company whose payment API suddenly stops working:

- Customers cannot complete payments.
- QA engineers discover the issue.
- Developers need to investigate it.
- The team lead needs to assign someone to fix it.
- Everyone needs to know whether the issue is resolved.

Without a centralized system, teams end up tracking these issues through emails, WhatsApp messages, or spreadsheets. IncidentIQ replaces that with a single platform that manages the **complete incident lifecycle**.

### Goals

- Give the team one source of truth for all technical incidents.
- Make ownership clear through assignment of engineers.
- Track progress from report to resolution.
- Provide visibility into incident volume, severity, and resolution performance.

---

## 2. Who uses IncidentIQ? (Roles)

IncidentIQ implements three roles:

| Role | Focus | Responsibilities |
|---|---|---|
| **Admin** | Full access | Manage users and their roles, view all incidents, assign or reassign engineers, delete incidents, access dashboard and analytics |
| **Team Lead** | Management | Create incidents, assign incidents to engineers, change severity and priority, monitor incident progress, review resolution details |
| **Engineer** | Execution | Report technical incidents, view assigned incidents, change status to Investigating, add investigation notes, mark incidents as Resolved |

### Permission matrix

> **Admin** has full access, so every action available to Team Lead and Engineer is also available to Admin.

| Capability | Admin | Team Lead | Engineer |
|---|:---:|:---:|:---:|
| Manage users and their roles | Yes | No | No |
| View all incidents | Yes | Yes | Assigned only |
| Report / create incidents | Yes | Yes | Yes |
| Assign / reassign incidents to engineers | Yes | Yes | No |
| Change severity and priority | Yes | Yes | No |
| Change status to Investigating | Yes | Yes | Yes (assigned incidents) |
| Add investigation notes | Yes | Yes | Yes (assigned incidents) |
| Mark incidents as Resolved and add resolution notes | Yes | Yes | Yes (assigned incidents) |
| Review resolution details | Yes | Yes | No |
| Monitor incident progress | Yes | Yes | Own incidents |
| Delete incidents | Yes | No | No |
| Access dashboard and analytics | Yes | No | No |

### How the roles interact

1. **Incident reported** — An Engineer (for example, a QA engineer) reports that the payment API is returning HTTP 500 errors.
2. **Incident assigned** — The Team Lead (or Admin) assigns the incident to an engineer, such as Rahul.
3. **Investigation** — Rahul investigates the issue, adds investigation notes, and updates the status to **Investigating**.
4. **Resolution** — Rahul fixes the problem, adds resolution notes, and marks the incident **Resolved**.
5. **Review and oversight** — The Team Lead reviews resolution details and monitors progress; the Admin oversees everything through the dashboard and analytics and manages users and roles.

---

## 3. Core Features (Modules)

IncidentIQ consists of six core modules.

### 3.1 Dashboard

Displays an overview of incidents:

- Total incidents
- Open incidents
- Investigating incidents
- Resolved incidents
- Incidents grouped by severity

### 3.2 Incident Creation

Authorized users can report technical problems by entering:

- Incident title
- Description
- Severity
- Assigned engineer
- Affected service

### 3.3 Incident Management

- View all incidents
- Update incident details
- Change severity
- Assign or reassign engineers
- Delete incidents

### 3.4 Incident Lifecycle Tracking

Every incident moves through three statuses:

```
Open  →  Investigating  →  Resolved
```

The system records status changes and resolution notes.

### 3.5 Search and Filtering

- Search by incident title
- Filter by status
- Filter by severity
- Filter by assigned engineer

### 3.6 Incident Analytics

- Calculate average resolution time (MTTR — Mean Time To Resolve)
- Display incident severity distribution
- Track resolved versus unresolved incidents

---

## 4. Incident Lifecycle — Example Walkthrough

**Scenario:** Payment API returns HTTP 500 errors, severity **P1 – High**.

| Step | What happens | Who | Status |
|---|---|---|---|
| 1. Reported | Incident is created: "Payment API returning HTTP 500 errors", severity P1 – High | Engineer (QA) | Open |
| 2. Assigned | Incident is assigned to Rahul | Team Lead | Open |
| 3. Investigation | Rahul investigates and updates the status; adds investigation notes | Engineer | Investigating |
| 4. Resolution | Rahul fixes the problem, adds resolution notes, and closes the incident | Engineer | Resolved |
| 5. Review | Resolution details are reviewed and progress is monitored | Team Lead / Admin | Resolved |

---

## 5. Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React.js | User interface |
| Backend | Node.js | Server runtime |
| API | Express.js | REST API development |
| Database | MongoDB | Store application data |
| ODM | Mongoose | Database schemas and operations |
| API integration | Axios | Frontend–backend communication |

---

## 6. Database Design

The application uses three MongoDB collections.

### Users

Stores user information and access level.

- Name
- Email
- Password hash
- Role (Admin, Team Lead, Engineer)

### Incidents

Stores each incident and its current state.

- Title
- Description
- Severity
- Status (Open, Investigating, Resolved)
- Assignee (engineer)
- Affected service
- Resolution notes
- Timestamps (created, updated, resolved)

### ActivityLogs

Stores the history of an incident.

- Incident creation
- Assignment changes
- Status changes
- Resolution notes

---

## 7. Out of Scope (Deliberately NOT Implemented)

Because of the five-hour deadline, the following are excluded from the initial version:

- Real-time monitoring integrations
- Automated infrastructure remediation
- Email notifications
- Complex escalation automation
- AI-based root-cause analysis

These are planned as future enhancements.

---

## 8. Summary

IncidentIQ gives engineering teams a simple, role-based workflow for handling technical incidents end to end:

**Report → Assign → Investigate → Resolve → Review**

With dashboards, search, filtering, analytics, and activity logs built on the MERN stack, teams can move from scattered messages and spreadsheets to one centralized incident management platform.
