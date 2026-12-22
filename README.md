# CivicPulse — Public Issue Reporting and Management System

> *"Building Better Communities, One Report at a Time."*

CivicPulse is a full-stack **MERN** web application (MongoDB, Express.js, React.js, Node.js) designed to connect citizens and municipal administration through a centralized, transparent public issue reporting and tracking workflow.

---

## 1. Problem Statement

Local infrastructure issues—such as potholes, garbage accumulation, water leakage, broken streetlights, blocked drainage, and damaged public property—often go unresolved due to fragmented reporting channels, lack of visibility into complaint progress, and inefficient routing to municipal departments.

## 2. Objectives

- Give citizens a simple digital platform to report public issues with photographic evidence, category, description, and location (address + optional OpenStreetMap coordinates).
- Provide municipal administrators with centralized triage, filtering, department assignment, status updates, analytics, and activity auditing.
- Maintain transparent, timestamped status histories and notifications across every stage of a complaint's lifecycle.
- Demonstrate clean full-stack architecture, security best practices, and automated backend testing.

## 3. Features

### Citizen Portal
- Account registration, login, JWT-backed session persistence, and password change.
- Personal dashboard with real MongoDB counts (total, pending, in-progress, resolved) and recent reports.
- Report Issue form with live client- and server-side validation, image upload with preview (JPEG/PNG/WebP, max 5MB), and optional interactive OpenStreetMap pin picker.
- My Complaints view with search, status/category filters, sorting, and pagination (responsive table + mobile cards).
- Complaint Details page showing full metadata, uploaded photo, map location pin, and complete timestamped status timeline.
- Edit or withdraw complaints while in `Submitted` or `Under Review` status.
- Real-time notification dropdown and dedicated notifications inbox with mark-as-read controls.
- Profile management page.

### Administrator Console
- Secure role-protected admin dashboard showing all 7 workflow status counts plus resolution rate and registered citizens/departments.
- Interactive **Recharts** visualizations:
  - Complaints by Category (Bar Chart)
  - Complaints by Status (Donut Chart)
  - Monthly Complaint Trends (Line Chart — reported vs. resolved)
- Complaint management table with search, status/category/priority/department/date-range filters, sorting, and pagination.
- Assign complaints to departments and optional field staff members (auto-transitions `Submitted`/`Under Review` to `Assigned`).
- Update complaint statuses with progress notes (**rejection reason is mandatory** when marking `Rejected`).
- CRUD management for municipal **Departments** and **Issue Categories**.
- Dedicated **Activity Logs** view showing a chronological audit trail across all complaints.

### Complaint Status Workflow
1. `Submitted`
2. `Under Review`
3. `Assigned`
4. `In Progress`
5. `Resolved`
6. `Rejected` *(mandatory reason required)*

---

## 4. Technologies Used

| Layer | Technology |
| --- | --- |
| Frontend | React 18 (Vite), JavaScript, Tailwind CSS v3, React Router v6, Axios, Recharts, Lucide React, React Hot Toast, Leaflet (OpenStreetMap) |
| Backend | Node.js, Express.js, JWT, bcryptjs, Multer, express-validator, Helmet, CORS, Morgan, express-rate-limit |
| Database | MongoDB (Local or Atlas) with Mongoose ODM |
| Testing | Jest, Supertest, mongodb-memory-server |
| Documentation & API | Postman collection, Markdown README, Code0 dev log template |

> **Note on OpenStreetMap / Leaflet:** CivicPulse uses free OpenStreetMap tiles via Leaflet—no paid Google Maps API key is required. Coordinates are optional, and complaints work smoothly with street addresses alone.

> **Note on `bcryptjs`:** Pure-JavaScript `bcryptjs` is used for full bcrypt password-hashing compatibility without native C++ build tool requirements on Windows/Linux.

---

## 5. Application Architecture & Folder Structure

```text
CivicPulse/
├── frontend/
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── .env.example
│   └── src/
│       ├── components/          # Reusable UI (Badges, Modal, Timeline, MapPicker, Pagination...)
│       ├── context/             # AuthContext (JWT hydration & RBAC state)
│       ├── layouts/             # PublicLayout & DashboardLayout (sidebar + notifications bell)
│       ├── pages/
│       │   ├── public/          # Landing, About, HowItWorks, Login, Register
│       │   ├── citizen/         # Dashboard, ReportIssue, MyComplaints, Details, Notifications, Profile
│       │   └── admin/           # AdminDashboard, ManageComplaints, Departments/Categories, ActivityLogs
│       ├── services/            # Axios client & modular API service files
│       ├── utils/               # Constants, formatters, helpers
│       ├── App.jsx
│       └── main.jsx
├── backend/
│   ├── config/                  # MongoDB connection & default constants
│   ├── controllers/             # Auth, Complaint, Department, Category, Notification, Dashboard, Public
│   ├── middleware/              # JWT auth/RBAC, Multer upload, validation, centralized error handler
│   ├── models/                  # User, Complaint, Department, Category, Notification
│   ├── routes/                  # Express REST route definitions
│   ├── services/                # Notification helper service
│   ├── tests/                   # Jest + Supertest integration test suite
│   ├── uploads/                 # Stored complaint photographs (gitignored except .gitkeep)
│   ├── utils/                   # ApiError, asyncHandler, JWT helpers, ID generator, seed script
│   ├── .env.example
│   ├── app.js                   # Express app (exported for Supertest)
│   └── server.js                # Entry point (DB connection + HTTP server)
├── CivicPulse.postman_collection.json
├── CODE0_DEV_LOG.md
├── .gitignore
└── README.md
```

---

## 6. MongoDB Database Models

1. **User**: `name`, `email` (unique), `password` (bcrypt-hashed, `select: false`), `phone`, `address`, `role` (`citizen` | `admin`), `isActive`, timestamps.
2. **Complaint**: `complaintId` (unique readable ID like `CP-2026-0001`), `title`, `description`, `category`, `image`, `address`, `location` (optional GeoJSON `Point` with sparse `2dsphere` index), `citizen` (ref `User`), `assignedDepartment` (ref `Department`), `assignedTo`, `priority`, `status`, `rejectionReason`, `statusHistory[]`, timestamps.
3. **Department**: `name` (unique), `description`, `contactEmail`, `isActive`, timestamps.
4. **Category**: `name` (unique), `slug` (unique), `description`, `icon`, `isActive`, timestamps.
5. **Notification**: `recipient` (ref `User`), `complaint` (ref `Complaint`), `title`, `message`, `isRead`, `createdAt`.

---

## 7. API Endpoint Documentation

### Health & Public
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | API health status |
| `GET` | `/api/public/stats` | Public | Real DB counts for landing page |

### Authentication
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register citizen (always forces `role: "citizen"`) |
| `POST` | `/api/auth/login` | Public | Authenticate and return JWT token |
| `GET` | `/api/auth/me` | Private | Fetch logged-in user |
| `PUT` | `/api/auth/profile` | Private | Update name, phone, address (cannot alter role) |
| `PUT` | `/api/auth/password` | Private | Change password |

### Complaints
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/complaints` | Private | Submit complaint (`multipart/form-data`, optional `image`) |
| `GET` | `/api/complaints/my` | Private | List logged-in citizen's complaints (search/filter/paginate) |
| `GET` | `/api/complaints` | Admin | List all complaints (filters: status, category, priority, dept, dates, search, sort, paginate) |
| `GET` | `/api/complaints/:id` | Owner / Admin | View single complaint (accepts ObjectId or `CP-YYYY-NNNN`) |
| `PUT` | `/api/complaints/:id` | Owner* / Admin | Edit complaint (*only in `Submitted`/`Under Review`) |
| `DELETE` | `/api/complaints/:id` | Owner* / Admin | Withdraw/delete complaint & clean up image |
| `PATCH` | `/api/complaints/:id/status` | Admin | Update status, log history, notify citizen (`Rejected` requires reason) |
| `PATCH` | `/api/complaints/:id/assign` | Admin | Assign department/staff, log history, notify citizen |

### Departments & Categories
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/departments` | Public / Admin | List active departments (admin can pass `?includeInactive=true`) |
| `POST` | `/api/departments` | Admin | Create department |
| `PUT` | `/api/departments/:id` | Admin | Update department |
| `DELETE` | `/api/departments/:id` | Admin | Delete department (blocked if complaints assigned) |
| `GET` | `/api/categories` | Public / Admin | List active categories |
| `POST` | `/api/categories` | Admin | Create category |
| `PUT` | `/api/categories/:id` | Admin | Update category |
| `DELETE` | `/api/categories/:id` | Admin | Delete category |

### Notifications & Dashboards
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/notifications` | Private | User notifications + unread count |
| `PATCH` | `/api/notifications/:id/read` | Owner | Mark notification read |
| `PATCH` | `/api/notifications/read-all` | Private | Mark all notifications read |
| `GET` | `/api/dashboard/citizen` | Private | Citizen stats & recent complaints |
| `GET` | `/api/dashboard/admin` | Admin | Admin KPI counts, charts data & recent activity |
| `GET` | `/api/dashboard/admin/activity` | Admin | Full chronological activity log |

---

## 8. Setup & Installation Instructions

### Prerequisites
- **Node.js** v18+ and **npm**
- **MongoDB** (local MongoDB Community Server running on `127.0.0.1:27017` or a MongoDB Atlas connection string)

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd CivicPulse
```

### 2. Configure Backend
```bash
cd backend
npm install
cp .env.example .env
```
Edit `backend/.env` and configure:
- `MONGODB_URI` (local MongoDB or Atlas URI)
- `JWT_SECRET` (a strong random string)
- Optional `SEED_ADMIN_*` and `SEED_CITIZEN_*` values if you want to seed sample accounts

Seed default departments, categories, and optional sample complaints:
```bash
npm run seed
```

Start the backend server:
```bash
npm run dev
```
The API runs at `http://localhost:5000/api`.

### 3. Configure Frontend
Open a second terminal:
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
The app runs at `http://localhost:5173`. Vite proxies `/api` and `/uploads` directly to `http://localhost:5000`.

---

## 9. Environment Variables

See `backend/.env.example` and `frontend/.env.example`.

- **Backend**: `NODE_ENV`, `PORT`, `CLIENT_URL`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `MAX_FILE_SIZE_MB`, optional `SEED_*`.
- **Frontend**: `VITE_API_URL`, `VITE_UPLOADS_URL`.

Never commit real `.env` files or secrets.

---

## 10. Running Automated Tests

Backend tests use **Jest**, **Supertest**, and **mongodb-memory-server** (no external database required to run tests):

```bash
cd backend
npm test
```

The suite covers:
- Citizen registration & role escalation prevention
- Duplicate registration & invalid/valid login
- Profile update role-protection
- Complaint submission with PNG upload & GeoJSON coordinates
- Invalid file-type rejection & input validation
- Cross-user access prevention & RBAC enforcement
- Department assignment & citizen edit lock after assignment
- Mandatory rejection reason validation
- Status update workflow & citizen notification creation/read
- Citizen, admin, and public dashboard analytics
- Department CRUD & authorization checks

Import `CivicPulse.postman_collection.json` into Postman for manual API testing.

---

## 11. Screenshots

Add your captured application screenshots to `docs/screenshots/` and link them here:
- Landing Page: `docs/screenshots/landing.png`
- Citizen Dashboard: `docs/screenshots/citizen-dashboard.png`
- Report Issue Form: `docs/screenshots/report-issue.png`
- Admin Analytics Dashboard: `docs/screenshots/admin-dashboard.png`
- Complaint Management Table: `docs/screenshots/admin-complaints.png`

---

## 12. Known Limitations

- Uploaded photographs are stored locally under `backend/uploads/` (for cloud deployments on ephemeral filesystems, integrate S3 or Cloudinary).
- Map tiles use public OpenStreetMap servers, which require internet connectivity in the browser.
- Notifications are polled periodically in the dashboard header rather than pushed over WebSockets.

## 13. Future Enhancements

- Cloud object storage (AWS S3 / Cloudinary) for uploaded complaint images.
- Real-time WebSocket (Socket.io) notifications and email/SMS alerts.
- Public ward-level complaint heatmap using MongoDB geospatial (`$near` / `$geoWithin`) queries.
- Citizen upvotes / duplicate detection for nearby complaints.
- Exportable CSV/PDF municipal reports for administrators.

---

## 14. Code0 AI Development Log

See [CODE0_DEV_LOG.md](./CODE0_DEV_LOG.md) for the template to record genuine Code0 VS Code Extension usage during assessment development.
