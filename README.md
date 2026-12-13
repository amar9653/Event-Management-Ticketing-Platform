# Event Management & Ticketing Platform

A BookMyShow-style event discovery and ticketing platform built with the **MERN stack**. Organizers can publish events, attendees can book seats or ticket tiers and pay securely in Razorpay test mode, and venue staff can validate tickets using QR codes.

> **Project:** WEINTERN Major Project — Full Stack Web (MERN), Team 1  
> **Duration:** 20 days  
> **Team size:** 5 members  
> **Status:** Project specification / implementation scaffold

---

## Table of Contents

- [Overview](#overview)
- [Objectives](#objectives)
- [User Roles](#user-roles)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Application Workflow](#application-workflow)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Core API Routes](#core-api-routes)
- [Database Collections](#database-collections)
- [Security and Booking Consistency](#security-and-booking-consistency)
- [Team Responsibilities](#team-responsibilities)
- [20-Day Development Plan](#20-day-development-plan)
- [Testing](#testing)
- [Deployment](#deployment)
- [Future Enhancements](#future-enhancements)
- [Contributing](#contributing)
- [License](#license)

---

## Overview

Event organizers often manage registrations through forms and spreadsheets. Manual processes can lead to duplicate bookings, fraudulent tickets, slow entry queues and limited visibility into event performance.

This project provides one platform for the complete event lifecycle:

1. Organizers submit events for admin approval.
2. Attendees discover events and select seats or ticket quantities.
3. The backend temporarily locks selected seats to prevent conflicting bookings.
4. Attendees complete payment through Razorpay test mode.
5. The backend verifies payment before confirming a booking.
6. Each confirmed ticket receives a unique QR code.
7. Organizers scan tickets at the venue and the system prevents duplicate check-ins.

## Objectives

- Create a polished, responsive interface based on a Figma prototype.
- Implement secure authentication and role-based authorization.
- Prevent two attendees from booking the same seat.
- Integrate Razorpay in test mode with server-side payment verification.
- Generate downloadable QR tickets.
- Provide event moderation, organizer dashboards and platform analytics.

## User Roles

| Role | Main permissions |
|---|---|
| Attendee | Register, browse approved events, book tickets, pay, view tickets and booking history, use wishlist and reviews where enabled. |
| Organizer | Create and manage own events, view attendees and sales, export attendee data, scan tickets and view analytics for own events. |
| Admin | Manage users, approve or reject submitted events, moderate platform activity and view platform-wide statistics. |

All role permissions must be enforced by the backend, not only by hiding frontend pages or buttons.

## Features

### Core features

- JWT authentication, password hashing with bcrypt and protected routes.
- Role-based access for Attendee, Organizer and Admin.
- Event creation, editing and submission for approval.
- Event discovery with keyword search, category, city, date and price filters, sorting and pagination.
- Event detail pages with schedule, venue information, organizer details and ticket tiers.
- Seat selection or ticket-tier quantity selection.
- Booking review, coupon entry and price breakdown.
- Razorpay test-mode order creation and payment signature verification.
- Booking history with upcoming and past bookings.
- Organizer dashboard with event, ticket-sales and revenue summaries.
- Admin event approval/rejection and user management.

### Advanced features

- Temporary seat locks with automatic expiry (TTL).
- Unique QR ticket generation and downloadable PDF tickets.
- Email delivery using Nodemailer.
- QR check-in scanner with duplicate-use prevention.
- Coupons with expiry dates and usage limits.
- Cancellation and simulated refund status tracking.
- Organizer analytics using Recharts.
- Wishlist and attendee reviews.
- Live seat availability using Socket.IO.
- Security hardening with Helmet, rate limiting, validation and sanitization.

Advanced features are stretch goals and should be marked complete only after they are implemented and tested.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, React Router, Tailwind CSS, Axios, Recharts |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| Validation | Joi or Zod |
| Payments | Razorpay (test mode) |
| Real-time | Socket.IO |
| QR and PDF | qrcode, PDFKit, html5-qrcode |
| File and image storage | Cloudinary |
| Email | Nodemailer |
| Design | Figma |
| Development tools | Git, GitHub, Postman |
| Deployment | Vercel / Render, MongoDB Atlas |

## Application Workflow

```mermaid
flowchart TD
    A[Organizer creates event] --> B[Admin reviews event]
    B -->|Approved| C[Event appears in public listing]
    B -->|Rejected| R[Organizer updates and resubmits]
    C --> D[Attendee selects seats or ticket tier]
    D --> E[Backend checks availability and locks seats]
    E --> F[Create Razorpay order]
    F --> G[Attendee completes test payment]
    G --> H[Backend verifies payment signature]
    H -->|Verified| I[Confirm booking]
    H -->|Failed| J[Keep booking unconfirmed and release lock as appropriate]
    I --> K[Generate unique QR ticket]
    K --> L[Show ticket and optionally email PDF]
    L --> M[Organizer scans QR at venue]
    M --> N{Ticket valid and unused?}
    N -->|Yes| O[Mark ticket as used]
    N -->|No| P[Reject check-in]
```

## Project Structure

A suggested monorepo structure:

```text
event-ticketing-platform/
├── client/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── features/
│       │   ├── auth/
│       │   ├── events/
│       │   ├── booking/
│       │   ├── tickets/
│       │   ├── organizer/
│       │   └── admin/
│       ├── hooks/
│       ├── layouts/
│       ├── pages/
│       ├── routes/
│       ├── services/
│       ├── utils/
│       ├── App.jsx
│       └── main.jsx
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   └── package.json
├── docs/
│   ├── figma-link.md
│   └── api-documentation.md
├── .gitignore
└── README.md
```

Adapt this structure to match the actual repository. Do not create duplicate folders if the project already has an agreed structure.

## Getting Started

### Prerequisites

Install the following:

- Node.js (LTS recommended)
- npm
- MongoDB locally or a MongoDB Atlas database
- Git
- Razorpay test account credentials for payment testing

### 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd event-ticketing-platform
```

### 2. Install backend dependencies

```bash
cd server
npm install
```

### 3. Configure backend environment

Create a `.env` file in the `server/` directory and add the variables listed in [Environment Variables](#environment-variables).

### 4. Start the backend

Use the script configured in `server/package.json`. For example:

```bash
npm run dev
```

### 5. Install frontend dependencies

Open another terminal:

```bash
cd client
npm install
```

### 6. Configure frontend environment

Create `client/.env` and set the backend API base URL, for example:

```env
VITE_API_URL=http://localhost:5000/api
```

### 7. Start the frontend

```bash
npm run dev
```

Open the local URL printed by Vite in your terminal.

> The commands above assume the suggested `client/` and `server/` layout and common npm scripts. Adjust them to the scripts and folders in the actual repository.

## Environment Variables

Never commit real credentials. Keep `.env` files out of Git and provide a sanitized `.env.example` for the team.

Example `server/.env.example`:

```env
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:5173

MONGODB_URI=mongodb://127.0.0.1:27017/event_ticketing

JWT_ACCESS_SECRET=replace_with_a_long_random_secret
JWT_REFRESH_SECRET=replace_with_another_long_random_secret
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

RAZORPAY_KEY_ID=rzp_test_replace_me
RAZORPAY_KEY_SECRET=replace_me
RAZORPAY_WEBHOOK_SECRET=replace_me

CLOUDINARY_CLOUD_NAME=replace_me
CLOUDINARY_API_KEY=replace_me
CLOUDINARY_API_SECRET=replace_me

SMTP_HOST=replace_me
SMTP_PORT=587
SMTP_USER=replace_me
SMTP_PASS=replace_me
EMAIL_FROM=no-reply@example.com
```

Example `client/.env.example`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_RAZORPAY_KEY_ID=rzp_test_replace_me
```

Only expose values intended for the browser in `VITE_` variables. Never put database passwords, JWT secrets, Razorpay secret keys, webhook secrets or Cloudinary API secrets in frontend environment variables.

## Core API Routes

The following is a proposed API contract. Confirm exact paths, request bodies and response formats with the backend team.

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| POST | `/api/auth/register` | Register an account | Public |
| POST | `/api/auth/login` | Sign in | Public |
| POST | `/api/auth/refresh` | Refresh access token | Refresh token |
| POST | `/api/auth/logout` | Sign out / revoke refresh session | Authenticated |
| GET | `/api/events` | List and filter approved events | Public |
| GET | `/api/events/:id` | Get event details | Public |
| POST | `/api/events` | Create an event | Organizer |
| PATCH | `/api/events/:id` | Update own event | Organizer |
| GET | `/api/events/:id/seats` | Get seat availability | Public |
| POST | `/api/bookings/lock` | Request temporary seat lock | Attendee |
| POST | `/api/bookings` | Create a pending booking | Attendee |
| GET | `/api/bookings/my-bookings` | Get attendee bookings | Attendee |
| POST | `/api/payments/order` | Create payment order | Attendee |
| POST | `/api/payments/verify` | Verify payment and confirm booking | Attendee / server verification |
| GET | `/api/tickets/:id` | Get ticket details | Ticket owner / authorized organizer |
| POST | `/api/tickets/validate` | Validate and redeem QR ticket | Organizer |
| GET | `/api/organizer/stats` | Get organizer analytics | Organizer |
| GET | `/api/admin/events/pending` | List events awaiting review | Admin |
| PATCH | `/api/admin/events/:id/approve` | Approve or reject an event | Admin |

Payment webhooks should use a separate server endpoint that verifies the provider's webhook signature against the raw request body.

## Database Collections

| Collection | Purpose |
|---|---|
| `users` | Account details, password hash, role and account status |
| `events` | Event details, organizer, venue, schedule, ticket tiers and approval status |
| `venues` / `seatmaps` | Venue and seat layout information |
| `bookings` | Attendee, event, selected seats or tiers, amount and booking status |
| `tickets` | Unique ticket token, booking reference and valid/used/cancelled status |
| `payments` | Provider order/payment references, amount and verification status |
| `coupons` | Discount rules, expiry and usage limits |
| `reviews` | Attendee ratings and feedback |
| `seatlocks` | Temporary seat reservations with expiry |

Add appropriate indexes for frequently queried fields. Use unique constraints where required, such as a ticket token and the event/seat booking relationship.

## Security and Booking Consistency

- Hash passwords with bcrypt; never store plaintext passwords.
- Verify JWTs and enforce role permissions in backend middleware.
- Validate and sanitize all incoming data.
- Configure CORS for trusted frontend origins.
- Use Helmet and rate limiting on sensitive endpoints.
- Keep all payment secrets on the server.
- Verify Razorpay signatures on the server before confirming a booking.
- Do not trust payment success messages sent by the browser.
- Make booking confirmation idempotent so duplicate callbacks cannot create duplicate tickets.
- Use atomic database operations or transactions to prevent conflicting seat reservations.
- A seat can be locked only if it is not already booked and is not actively locked by another attendee.
- Expire temporary locks automatically and re-check availability before confirming a booking.
- Make QR tokens unpredictable and validate ticket status on the server.
- Mark a ticket as used atomically so simultaneous scans cannot both succeed.

**Important:** A MongoDB TTL index removes expired documents asynchronously; it is not an exact real-time timer. Booking logic must check the lock's expiry timestamp itself. For multi-document booking/payment updates, use MongoDB transactions where the deployment supports them, or design carefully with atomic conditional updates and idempotency.

## Team Responsibilities

| Team member | Responsibility |
|---|---|
| Harassis Singh | Full-stack team member — responsibilities to be assigned by the team |
| Ragini Shamkant More | Full-stack team member — responsibilities to be assigned by the team |
| Priya Ganjvani | Full-stack team member — responsibilities to be assigned by the team |
| Ashpak Nisar Attar | Full-stack team member — responsibilities to be assigned by the team |
| Sandra Sebastian | UI/UX design, Figma design system, prototype, usability review and design handoff |

Suggested work split:

- **UI/UX:** User flows, wireframes, reusable Figma components, responsive hi-fi screens and prototype.
- **Frontend developers (2):** React pages, reusable components, seat selection, checkout, attendee and organizer dashboards.
- **Backend developers (2):** Authentication, event APIs, seat-lock service, bookings, payments, tickets, QR validation and security.
- **Everyone:** API contract reviews, integration testing, code reviews, documentation and demo preparation.

Confirm the four development assignments with the team before implementation.

## 20-Day Development Plan

| Days | Planned work |
|---|---|
| 1–2 | Requirements, user flows, Figma wireframes, database design, repository setup and API contract |
| 3–7 | Design system, authentication, event CRUD, listing/search and event details |
| 8–12 | Seat/tier selection, booking and locking, checkout, Razorpay test integration and My Bookings |
| 13–17 | QR tickets, email, scanner, coupons, dashboards, analytics and real-time updates |
| 18–20 | Security hardening, integration testing, deployment, documentation and final demo |

## Testing

Use Postman to test backend APIs and browser testing for the frontend.

Minimum test scenarios:

- Register and sign in with each role.
- Confirm that protected routes reject unauthenticated users.
- Confirm that users cannot access another role's protected APIs.
- Confirm that unapproved events do not appear in public listings.
- Attempt to lock the same seat from two separate user sessions.
- Confirm that expired locks can no longer block a seat.
- Confirm that an unverified or failed payment never confirms a booking.
- Confirm that repeated payment callbacks do not create duplicate tickets.
- Scan a valid QR ticket and verify that a second scan is rejected.
- Test filters, pagination, form validation and responsive layouts.
- Test organizer and admin access boundaries.

## Deployment

Suggested deployment services:

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** MongoDB Atlas
- **Images:** Cloudinary

Before deployment:

1. Set production environment variables in the hosting provider.
2. Restrict CORS to the deployed frontend domain.
3. Use HTTPS.
4. Configure the production database and indexes.
5. Configure Razorpay test credentials and webhook URL.
6. Verify frontend API URLs and backend health.
7. Test the complete booking and QR check-in flow in the deployed environment.

Use test credentials and test payments for demonstrations. Do not process real payments unless the project is separately configured and approved for live transactions.

## Future Enhancements

- Redis-based distributed seat locks for higher traffic.
- Advanced event recommendations and personalized discovery.
- Multiple payment methods and production payment support.
- Organizer payout and settlement workflows.
- Multi-language support and accessibility improvements.
- Audit logs and more detailed operational monitoring.

## Contributing

1. Create a feature branch from the agreed development branch.
2. Keep commits focused and use clear commit messages.
3. Follow the shared code style and folder conventions.
4. Test your changes locally.
5. Open a pull request with a description and relevant screenshots/API notes.
6. Request a review before merging.

Suggested branch names:

```text
feature/authentication
feature/event-listing
feature/seat-selection
feature/payment-integration
feature/qr-ticket
feature/organizer-dashboard
feature/admin-panel
```

## License

This project is developed as part of the WEINTERN Major Project Programme. Add a formal license here if the team decides to distribute the source code under one.
