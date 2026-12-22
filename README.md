# WH Academy — Course Enrollment & Learning Platform

WH Academy is a full-stack course enrollment and learning management system built with **Next.js 16** (`frontend/`) and a **monolithic Express 5 + MongoDB** API server (`backend/index.js`).

## Problem Statement

Learners often struggle to find organized video courses with clear lesson sequences, while instructors and administrators need role-separated workspaces to publish courses, manage lectures, track enrollments, and control user access without risking privilege escalation or cross-account edits.

## Roles & Permissions

| Capability | Student | Instructor | Admin |
|---|:---:|:---:|:---:|
| Browse, search, filter, sort & paginate courses | Yes | Yes | Yes |
| View course details & watch embedded video lectures | Yes | Yes | Yes |
| Enroll in a course (Stripe-ready checkout placeholder) | Yes | No | Yes |
| View, update status & cancel own enrollments | Yes | No | Yes |
| Create / edit / delete courses | No | Own courses only | All courses |
| Add / edit / delete lectures | No | Own courses only | All lectures |
| View enrolled students | No | Own courses only | All enrollments |
| View all users, change roles & block/unblock users | No | No | Yes |

After login, `/dashboard` automatically redirects each user to their role-specific panel:
- **Student**: `/dashboard/student`
- **Instructor**: `/dashboard/instructor`
- **Admin**: `/dashboard/admin`

## Key Features

- **Authentication & JWT Security**: Email/password registration and login plus Google OAuth powered by Better Auth (`jwt()` plugin). Protected routes redirect back to the intended URL after sign-in.
- **Course Catalog (Server-Side)**: `GET /courses` supports server-side search, category filtering, free/paid filtering, sorting, and pagination backed by MongoDB.
- **Course Player**: Embedded video playback supporting YouTube, Vimeo, direct video files (`.mp4`, `.webm`, `.ogg`), and iframe fallback with autoplay disabled.
- **Full CRUD Across 3 Collections**: `courses`, `lectures`, and `enrollments` with server-side input validation and ownership checks.
- **Role-Based Dashboards with Live Stats**: Each dashboard reads real counts, totals, and category/role bar charts from MongoDB.
- **Admin User Controls**: Search and filter users, change roles (`student`, `instructor`, `admin`), and block/unblock accounts (enforced immediately on the server).
- **Stripe-Ready Checkout Placeholder**: `/checkout/[courseId]` records enrollments using server-verified course prices from MongoDB without charging a card yet.

## Tech Stack

- **Frontend (`frontend/`)**: Next.js 16 (App Router, JavaScript), React 19, Tailwind CSS v4, HeroUI v3, `react-icons`, `react-fast-marquee`, Better Auth client
- **Backend (`backend/`)**: Node.js, Express 5 (monolithic `backend/index.js`), MongoDB native driver (`mongodb`), `jose-cjs`, `cors`, `dotenv`
- **Database**: MongoDB (`wh-academy` database)
- **Authentication**: Better Auth + MongoDB adapter + JWT plugin (JWKS)

No Strapi, SQL, PostgreSQL, or Neon DB is used in this project.

## Environment Variables

### Backend (`backend/.env`)
```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority
MONGODB_DB=wh-academy
NEXT_CLIENT_URL=http://localhost:3000
```

### Frontend (`frontend/.env`)
```env
BETTER_AUTH_SECRET=replace-with-random-secret
BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_SERVER_URL=http://localhost:5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
```

## Running Locally

```bash
# Terminal 1 — Backend
cd backend
npm install
npm run dev

# Terminal 2 — Frontend
cd frontend
npm install
npm run dev
```

## Live Links & Admin Login

- **Frontend Live URL**: _(add deployment URL here)_
- **Backend Live URL**: _(add deployment URL here)_
- **Admin Login**: Register an account via `/signup`, then promote that user document in MongoDB (`wh-academy.user`) by setting `role: "admin"`. _(For security, no hardcoded admin password is committed in this repository, and `role` cannot be self-assigned during registration.)_

## Where the JWT Token Is Stored and Why

Better Auth stores the authenticated session in an **HttpOnly cookie** on the Next.js origin rather than in `localStorage`. On protected requests, Next.js Server Actions (`frontend/src/lib/Action/CrudAction.js`) call `auth.api.getToken({ headers })` on the server to mint/retrieve the signed JWT and forward it as an `Authorization: Bearer <token>` header to the Express backend.

**Why**: Keeping the session out of `localStorage` prevents client-side XSS scripts from reading or exfiltrating the token, while still allowing stateless JWT verification on the Express API via Better Auth's JWKS endpoint.

## One Design Decision and Why

**Live Role & Block Lookup Inside `verifyToken` (Express Monolith)**: After `jose-cjs` verifies the JWT signature against Better Auth's JWKS (with a direct MongoDB `jwks` collection fallback for reliability during cold starts), `backend/index.js` fetches the current user document from MongoDB to attach `req.user.role` and check `req.user.isBlocked`. Even though this adds one lightweight indexed read per private request, it ensures that when an Admin changes a user's role or blocks an account, access is revoked or updated **immediately** rather than waiting for the existing JWT to expire.
