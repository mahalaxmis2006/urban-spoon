# URBAN SPOON — Restaurant Website & Reservation Management System

![Stack](https://img.shields.io/badge/Stack-MERN-211421?style=flat-square)
![Frontend](https://img.shields.io/badge/Frontend-React%2018%20%2B%20Vite%20%2B%20Tailwind-D6FF52?style=flat-square&labelColor=211421)
![Backend](https://img.shields.io/badge/Backend-Node.js%20%2B%20Express-B8A3C9?style=flat-square&labelColor=211421)
![Database](https://img.shields.io/badge/Database-MongoDB%20%2B%20Mongoose-F1EBDD?style=flat-square&labelColor=211421)

**Project Name:** Urban Spoon  
**Project Type:** Full-Stack Restaurant Website & Reservation Management Platform  
**Technology:** MERN Stack (MongoDB, Express.js, React.js, Node.js)  
**Purpose:** MERN Stack Internship Project (aligned with the Sysslan IT Solutions MERN Stack Development Task List and extended with production-grade reservation workflows)

---

## Table of Contents

1. [Introduction](#1-introduction)
2. [Project Overview](#2-project-overview)
3. [Project Objectives](#3-project-objectives)
4. [Original Internship Task Requirements (5 Levels)](#4-original-internship-task-requirements-5-levels)
5. [Additional Advanced Features Implemented](#5-additional-advanced-features-implemented)
6. [Technology Stack](#6-technology-stack)
7. [Design System and UI/UX](#7-design-system-and-uiux)
8. [Application Workflow — Step by Step](#8-application-workflow--step-by-step)
9. [System Architecture](#9-system-architecture)
10. [Project Folder Structure](#10-project-folder-structure)
11. [Database Design](#11-database-design)
12. [API Documentation](#12-api-documentation)
13. [Reservation Status System](#13-reservation-status-system)
14. [Security Implementation](#14-security-implementation)
15. [Installation and Setup](#15-installation-and-setup)
16. [Environment Variables](#16-environment-variables)
17. [Running the Application](#17-running-the-application)
18. [Testing and Verification](#18-testing-and-verification)
19. [Screenshots](#19-screenshots)
20. [Challenges and Learnings](#20-challenges-and-learnings)
21. [Future Enhancements](#21-future-enhancements)
22. [Contribution and Project Information](#22-contribution-and-project-information)

---

## 1. Introduction

**Urban Spoon** is a full-stack web application built for a contemporary dining restaurant located in Indiranagar, Bengaluru. It pairs a public-facing restaurant website with a table reservation inquiry system, a two-factor guest tracking portal, and an authenticated administrative console.

In many small and mid-sized restaurants, table bookings happen informally over phone calls or scattered messages, making it difficult for hosts to track capacity, dietary notes, or requested time changes—and leaving guests without clear confirmation status. Urban Spoon addresses this by giving guests a structured multi-step inquiry flow that issues a unique Reference ID immediately upon submission, while giving restaurant staff one workspace to review inquiries, detect seating conflicts, manage the seasonal menu, and moderate guest feedback.

At a technical level, the React single-page application (`client/`) communicates over HTTP/JSON via Axios with an Express REST API (`server/`), which validates and sanitizes every request before reading or persisting documents in MongoDB via Mongoose.

---

## 2. Project Overview

### Customer Side
- **Explore the Restaurant:** Browse the editorial homepage (`/`), brand philosophy (`/about`), private dining and group experiences (`/experiences`), and Bengaluru location/hours (`/contact`).
- **Browse & Filter the Menu:** Inspect the full seasonal menu (`/menu`) with live search and instant suggestions, category tabs (`All`, `Starters`, `Main Course`, `Desserts`, `Drinks`, `Vegetarian`, `Vegan`, `Chef Specials`), dietary filters, allergen exclusions, price sorting (`₹`), and availability status.
- **Inspect Dish Details:** Open any plate in a detail modal (`DishModal`) showing preparation time, spice level, ingredient list, dietary tags, and declared allergens.
- **Submit Table Inquiries:** Complete a 6-step reservation inquiry form (`/reserve`) with live slot capacity checks, seating preferences, occasion details, and dietary notes.
- **Receive & Save Confirmation:** Receive a backend-generated unique Reference ID (`US-YYYY-XXXXXX`), copy it to the clipboard, or download a formatted PDF confirmation dossier (`/reservation-confirmation`).
- **Track, Modify, or Cancel Inquiries:** Look up an inquiry at `/track-reservation` using the Reference ID plus a verified email address or phone number, view the live status timeline, check reservation history, submit a modification request, or cancel an active inquiry.
- **Submit Reviews & Join Newsletter:** Share multi-category guest feedback (`/feedback`) and subscribe to the seasonal table dispatch in the footer.

### Admin Side
- **Secure Admin Login:** Authenticate via `/admin/login` using bcrypt-verified credentials and JWT Bearer/`httpOnly` cookie sessions.
- **Dashboard Overview (`/admin`):** Monitor real database counts (total inquiries, pending review, confirmed, modification requests, cancelled, today's bookings, upcoming bookings) and weekly demand bars.
- **Manage Reservations (`/admin/reservations`):** Switch between a searchable/filterable/paginated table and Daily/Weekly/Monthly calendar views; detect slot capacity conflicts; view priority tags (`Large Group`, `Birthday`, `Anniversary`, `Dietary Care`, `Modification Pending`); confirm, decline, suggest alternative dates/times, resolve guest modification requests, add internal host notes, or export CSV.
- **Menu CRUD (`/admin/menu`):** Create, edit, and delete dishes, update INR (`₹`) prices, categories, ingredients, allergens, dietary tags, spice levels, availability toggles, and upload dish images.
- **Customer Directory (`/admin/customers`):** View aggregated guest inquiry histories, confirmed visit counts, occasions, and recurring dietary notes.
- **Review Moderation (`/admin/reviews`):** Approve, hide, or delete submitted guest reviews (only approved reviews appear on the homepage).
- **Analytics (`/admin/analytics`):** View database-derived confirmation/cancellation rates, 14-day inquiry trends, popular days, popular time slots, guest count distribution, occasions, and menu category popularity.
- **Capacity, Subscribers & Audit Log (`/admin/settings`):** Configure maximum seating capacity, maximum guests per time slot, booking cutoff hours, active time slots, and closed dates/holidays; export newsletter subscribers as CSV; and inspect the admin/guest activity log.

---

## 3. Project Objectives

- Build a responsive restaurant web application that adapts cleanly across mobile, tablet, laptop, and desktop viewports.
- Replace static menu cards with an interactive menu supporting category, dietary, allergen, search, and price-sorting controls.
- Implement a structured multi-step table inquiry workflow connected to a persistent backend database.
- Integrate the React frontend with a Node.js + Express REST API and MongoDB Atlas / local MongoDB.
- Generate collision-checked unique reservation Reference IDs on the backend for every inquiry.
- Provide a verified customer inquiry tracking system supporting status timelines, modification requests, and cancellations.
- Build a role-protected admin dashboard with full CRUD operations for menu items, reservation management, review moderation, and operational settings.
- Apply practical full-stack engineering practices: centralized error handling, input sanitization, rate limiting, JWT authentication, and clean separation of routes, controllers, services, and models.

---

## 4. Original Internship Task Requirements (5 Levels)

The project started from the five progressive levels outlined in the **Sysslan IT Solutions MERN Stack Development Task List** and expanded each level into production-structured code.

### Level 1 — Basic Website Layout
- **Objective:** Establish the restaurant brand presence, core navigation, hero messaging, visual identity, and footer.
- **What Was Developed:** Responsive navigation header (`Navbar.jsx`), full-screen asymmetrical hero section (`HomePage.jsx`), brand philosophy section, signature food imagery in `client/public/images/`, and structured footer (`Footer.jsx`) with Bengaluru address and opening hours.
- **How It Was Implemented:** Built modular React components styled with Tailwind CSS utility classes and custom editorial CSS tokens (`index.css`), with transparent-to-solid scroll transitions on the navbar and a responsive mobile drawer.
- **Technologies Used:** React 18, Vite, Tailwind CSS, Lucide React, Framer Motion.
- **Outcome:** A distinctive, non-template landing layout that communicates Urban Spoon's identity clearly across screen sizes.

### Level 2 — Menu & Information
- **Objective:** Present dishes with pricing, categories, dietary context, and restaurant background information.
- **What Was Developed:** Interactive menu preview on the homepage, full `/menu` page (`MenuPage.jsx`), dish inspection modal (`DishModal.jsx`), and dedicated story page (`/about`, `AboutPage.jsx`) detailing culinary ethos and team roles.
- **How It Was Implemented:** Menu items are fetched dynamically from `GET /api/menu`, formatted in Indian Rupees (`₹`) via `formatINR`, and grouped across categories (`Starters`, `Main Course`, `Desserts`, `Drinks`, `Vegetarian`, `Vegan`, `Chef Specials`).
- **Technologies Used:** React state/memoization, Axios (`menuApi`), Express, Mongoose (`MenuItem`).
- **Outcome:** Guests can inspect pricing, ingredients, spice levels, and allergens dynamically from the database rather than static HTML.

### Level 3 — Contact & Timings
- **Objective:** Give visitors clear ways to find the dining room, check service hours, and reach the host desk.
- **What Was Developed:** Dedicated `/contact` page (`ContactPage.jsx`), private dining overview (`/experiences`, `ExperiencesPage.jsx`), and persistent contact metadata in the footer.
- **How It Was Implemented:** Organized Indiranagar, Bengaluru address details, Tuesday–Sunday service hours, direct `tel:` and `mailto:` links, and direct calls-to-action into `/reserve` and `/track-reservation`.
- **Technologies Used:** React Router DOM, Tailwind CSS responsive grids, Lucide React icons.
- **Outcome:** Visitors have immediate access to hours, location, and booking entry points without hunting through menus.

### Level 4 — Table Inquiry Backend
- **Objective:** Replace static forms with a real Node.js + Express + MongoDB table inquiry pipeline.
- **What Was Developed:** Multi-step table inquiry form (`ReservePage.jsx`), Express server (`server.js`), MongoDB connection (`config/db.js`), `Reservation` Mongoose schema, REST endpoints (`reservationRoutes.js`), server-side validation/sanitization (`utils/sanitize.js`), and confirmation view (`ReservationConfirmationPage.jsx`).
- **How It Was Implemented:** Frontend validates each step before submission and sends a `POST /api/reservations` request; the backend validates fields, checks closed dates and booking cutoffs, generates a unique `referenceId`, saves the document to MongoDB, logs an `ActivityLog` entry, and returns the confirmation payload.
- **Technologies Used:** Node.js, Express, Mongoose, Validator, Axios.
- **Outcome:** Every inquiry persists reliably in MongoDB and presents a verifiable confirmation dossier.

### Level 5 — Advanced UI & Practical Enhancements
- **Objective:** Add menu filtering, an administrative console, confirmation summaries, refined interactions, and full responsiveness.
- **What Was Developed:** Sticky multi-axis menu filters, protected `/admin` workspace (`AdminLayout.jsx` + 7 admin pages), interactive confirmation PDF download, hover and scroll reveal animations, skeleton loaders (`EditorialSkeleton.jsx`), toast notifications (`ToastContext.jsx`), and mobile-adapted drawers/tables.
- **How It Was Implemented:** Combined Framer Motion transitions (with `prefers-reduced-motion` support), custom desktop cursor (`CustomCursor.jsx`), Midnight Plum / Warm Porcelain surface toggle (`ThemeContext.jsx`), and real-time API-backed admin tables and controls.
- **Technologies Used:** Framer Motion, jsPDF, Tailwind CSS, JWT, bcryptjs.
- **Outcome:** A cohesive full-stack product connecting customer discovery, table booking, and host operations.

---

## 5. Additional Advanced Features Implemented

Beyond the five internship levels, the following features are implemented end-to-end in the codebase:

### A. Unique Reservation Reference ID (`server/services/referenceIdService.js`)
- Generated exclusively on the backend using `crypto.randomBytes(6)` mapped to an unambiguous uppercase alphanumeric alphabet (`23456789ABCDEFGHJKMNPQRSTUVWXYZ`, avoiding `0/O` and `1/I/L`).
- Formatted as **`US-YYYY-XXXXXX`** (for example, `US-2026-A7K92X`) and checked against MongoDB (`Reservation.exists`) up to 10 attempts to guarantee uniqueness.
- Guests can copy the ID in one click or download a PDF confirmation dossier (`jsPDF`) on `/reservation-confirmation`.

### B. Verified Reservation Status Tracking (`TrackReservationPage.jsx`, `reservationController.js`)
- Customers look up inquiries at `/track-reservation` by providing **both** their `Reference ID` and a second verification factor (**email address or phone number** matching the booking).
- Contact info returned to the browser is partially masked (`maskEmail`, `maskPhone`), and private internal host notes (`adminNotes`) are omitted.
- Displays a dynamic 4-stage status timeline (`Inquiry Submitted` → `Pending Review` → `Confirmed / Modification Requested / Declined / Cancelled` → `Dining Experience`), host messages, suggested alternative dates/times, and a timestamped `statusHistory` list.
- Also provides a **Past & Upcoming History** tab (`GET /api/reservations/history`) after email/phone verification.

### C. Reservation Modification Workflow (`POST /api/reservations/modify`, `PATCH /api/admin/reservations/:id/modification`)
- Customers can request changes to date, time, guest count, seating preference, or special requests from `/track-reservation`.
- Requests are appended to `reservation.modificationRequests` with status `Pending`, the reservation moves to `Modification Requested`, and admins see a `Modification Pending` priority badge in the dashboard.
- Admins can **Approve & Confirm** (automatically applying requested changes and updating status to `Confirmed`) or **Reject** with a response note.

### D. Reservation Cancellation Workflow (`POST /api/reservations/cancel`)
- Customers can cancel an active inquiry with an optional reason.
- Rather than deleting the database record, `cancellationRequest` (`requested`, `reason`, `requestedAt`) is recorded, `status` changes to `Cancelled`, and an `ActivityLog` entry is created so admins retain a complete audit trail.

### E. Admin Dashboard & Analytics (`AdminOverviewPage.jsx`, `AdminReservationsPage.jsx`, `AdminAnalyticsPage.jsx`)
- Protected by JWT + role authorization (`protectAdmin`, `requireRole`).
- Overview displays live counts (`totalInquiries`, `pendingInquiries`, `confirmedInquiries`, `modificationRequestedInquiries`, `cancelledInquiries`, today's & upcoming counts) and weekly demand bars.
- Reservations console supports search (`referenceId`, name, email, phone), status/date/min-guest filters, sorting, pagination, CSV export, priority tags (`Large Group`, `Birthday`, `Anniversary`, `Surprise`, `Celebration`, `Dietary Care`), and a slide-over detail drawer.
- Analytics page computes confirmation rate, cancellation rate, average party size, 14-day inquiry trend, popular days, popular time slots, guest count distribution, occasion breakdown, and menu category popularity directly from MongoDB.

### F. Full Menu Management & Image Upload (`AdminMenuPage.jsx`, `menuController.js`)
- Create, edit, and delete dishes; toggle tonight's availability and `isPopular` status directly from the admin grid; manage INR prices, ingredients, allergens, dietary tags, spice levels, and prep times.
- Image uploads (`POST /api/admin/menu/upload` via `multer`) automatically upload to Cloudinary if `CLOUDINARY_*` environment variables are configured, or store locally in `server/uploads/` when running without Cloudinary.

### G. Customer Feedback & Moderation (`FeedbackPage.jsx`, `AdminReviewsPage.jsx`)
- Guests submit ratings across four dimensions (`Food`, `Service`, `Ambience`, `Overall Experience`), an optional reservation Reference ID, and a written note (`POST /api/reviews`).
- New reviews start with `approved: false`; admins approve, hide, or delete them in `/admin/reviews`. Only approved reviews appear in the homepage carousel, and seeded demo reviews are clearly tagged `Sample Demo Review`.

### H. Notifications & Email Integration (`ToastContext.jsx`, `AdminLayout.jsx`, `emailService.js`)
- **In-App Toast Notifications:** Client-side toast banner queue for reservation submissions, copies, menu edits, errors, and newsletter feedback.
- **Admin Notification Center:** Header bell icon in `AdminLayout` polls `/api/admin/reservations/overview` every 30 seconds and lists pending/modification inquiries requiring host attention.
- **Configurable Email Service:** `emailService.js` builds styled HTML emails via Nodemailer for `inquiry_submitted`, `reservation_confirmed`, `reservation_declined`, `modification_requested`, `modification_approved`, and `reservation_cancelled`. When `SMTP_HOST`/`SMTP_USER`/`SMTP_PASS` are unset, it logs a safe console preview without blocking requests.

### I. Reservation Calendar (`AdminReservationsPage.jsx`, `GET /api/admin/reservations/calendar`)
- Toggle between List and Calendar views with **Daily**, **Weekly**, and **Monthly** scopes, grouping reservations chronologically by date with time, party size, seating, and status badges.

### J. Capacity Management & Conflict Detection (`conflictService.js`, `AdminSettingsPage.jsx`, `RestaurantSettings.js`)
- Admins configure `maxSeatingCapacity`, `maxGuestsPerSlot`, `bookingCutoffHours`, `availableTimeSlots`, and `closedDates`/`holidays`.
- Both the customer reservation form (`/api/reservations/availability`) and the admin detail drawer evaluate slot occupancy against active bookings (`Pending Review`, `Confirmed`, `Modification Requested`), flag `Capacity Alert` warnings when exceeded, and suggest open time slots and nearby open dates.

---

## 6. Technology Stack

Verified from `client/package.json`, `server/package.json`, and project source files:

| Layer | Technology | Purpose | Where It Is Used |
| :--- | :--- | :--- | :--- |
| Frontend | React `18.3.1` | Component UI & state management | `client/src/` |
| Frontend | Vite (`@vitejs/plugin-react` `4.3.4`) | Fast dev server & production bundler | `client/vite.config.js` |
| Frontend | JavaScript (ES Modules) | Application logic across client & server | `client/src/`, `server/` |
| Frontend | HTML5 & CSS3 | Document shell, custom grain/scrollbars, variables | `client/index.html`, `client/src/styles/index.css` |
| Frontend | Tailwind CSS `3.4.17` | Utility-first layout & custom design tokens | `client/tailwind.config.js` |
| Frontend | React Router DOM `7.1.1` | Client-side routing & protected admin routes | `client/src/App.jsx` |
| Frontend | Framer Motion `11.15.0` | Page transitions & subtle scroll reveals | `PublicLayout.jsx`, `HomePage.jsx`, `MenuPage.jsx` |
| Frontend | Lucide React `0.469.0` | Crisp minimal iconography | Components & pages across `client/src/` |
| Frontend | Axios `1.7.9` | HTTP client with JWT request interceptor | `client/src/services/api.js` |
| Frontend | jsPDF `2.5.2` | Client-side PDF reservation dossier export | `ReservationConfirmationPage.jsx` |
| Backend | Node.js (ESM) | Server runtime | `server/server.js`, `server/scripts/` |
| Backend | Express.js `4.21.2` | REST API routing & middleware pipeline | `server/routes/`, `server/controllers/` |
| Database | MongoDB & Mongoose `8.9.5` | Document storage, schemas, indexes & aggregations | `server/config/db.js`, `server/models/` |
| Security | JSON Web Token `9.0.2` & bcryptjs `2.4.3` | Admin authentication & password hashing | `authController.js`, `authMiddleware.js`, `Admin.js` |
| Security | Helmet `8.0.0`, CORS `2.8.5`, express-rate-limit `7.5.0`, validator `13.12.0`, cookie-parser `1.4.7` | HTTP security headers, CORS whitelist, rate limiting, validation, cookies | `server/server.js`, `rateLimiters.js`, `sanitize.js` |
| Uploads/Email | Multer `1.4.5-lts.1`, Cloudinary `2.5.1`, Nodemailer `6.10.0`, dotenv `16.4.7` | Optional dish image uploads, optional SMTP email, env config | `menuRoutes.js`, `menuController.js`, `emailService.js` |
| Tooling | Git, GitHub, VS Code, PowerShell / npm | Version control & local development workflow | Repository root |

---

## 7. Design System and UI/UX

Urban Spoon uses a dark-and-light editorial magazine aesthetic rather than a standard card-grid restaurant template.

### Color Palette (`client/tailwind.config.js`)

| Role | Name | Hex / Value | Usage |
| :--- | :--- | :--- | :--- |
| Primary Background | Midnight Plum | `#211421` | Hero, story, reviews, menu, and admin surfaces |
| Deep Background | Deep Plum | `#180E18` | Footer, quote band, admin shell, inputs |
| Elevated Surface | Surface Plum | `#2A1A2B` | Form containers, drawers, skeleton panels |
| Secondary Background | Warm Porcelain | `#F1EBDD` | Contrasting editorial sections & day-mode toggle |
| Warm Highlight | Warm Accent | `#E6DEC9` | Row hover highlights on Porcelain sections |
| Primary Accent | Electric Chartreuse | `#D6FF52` | Primary CTAs, selected filters, Reference IDs, confirmed badges |
| Secondary Accent | Dusty Lilac | `#B8A3C9` | Secondary copy, modification badges, secondary bars |
| Light Text | Soft Ivory | `#F6F0E7` | Primary typography on dark surfaces |
| Dark Text | Ink Plum | `#251727` | Primary typography on Warm Porcelain |
| Muted Text | Ash Lavender | `#95879A` | Metadata labels, muted timestamps, subtitles |
| Hairline Borders | Translucent Ivory / Ink | `rgba(246,240,231,0.14)` / `rgba(37,23,39,0.16)` | 1px editorial dividers instead of heavy drop-shadow boxes |

### Typography & Layout Decisions
- **Headings (`Space Grotesk`):** Tight tracking (`-0.03em` to `-0.04em`), uppercase display headlines, and oversized hero scaling.
- **Body (`DM Sans`):** Clean legibility for descriptions, forms, and admin tables.
- **Editorial Quotes (`Cormorant Garamond`):** Italicized pull-quotes and storytelling accents.
- **Layout & Motion:** Asymmetrical 12-column grids, rotated vertical labels (`.vertical-label`), overlapping collage photography, rotating circular hero stamp, desktop-only subtle cursor (`CustomCursor.jsx`), SVG film-grain overlay (`.grain-layer`), `prefers-reduced-motion` support, and a surface contrast toggle (`ThemeContext.jsx`).
- **Mobile Layout:** Dedicated mobile drawer navigation in `Navbar.jsx`, horizontally scrollable category filter strips, stacked form grids, and horizontal-scroll-safe admin tables (`overflow-x-auto`).

---

## 8. Application Workflow — Step by Step

### Customer Workflow
1. Customer opens the website (`/`).
2. Customer explores the hero, kitchen philosophy, signature dishes, story, experiences, and approved guest reviews.
3. Customer navigates to `/menu` (or uses the homepage interactive preview) to search, filter by category/diet/allergens, sort by price (`₹`), and open `DishModal` for full plate details.
4. Customer clicks **Reserve** (`/reserve`)—optionally pre-filled with an occasion from `/experiences`.
5. Across the 6-step form, the customer selects a date and party size (triggering live `GET /api/reservations/availability` capacity checks), selects a time slot, enters contact details, chooses seating/occasion/dietary preferences, and reviews the summary.
6. Frontend validates each step client-side (`validateCurrentStep`).
7. On submission, `reservationApi.create` sends `POST /api/reservations`.
8. Backend (`reservationController.js`) sanitizes and validates inputs, verifies the date is not in the past, closed, or past the same-day cutoff (`conflictService.js`), generates a unique `US-YYYY-XXXXXX` Reference ID (`referenceIdService.js`), saves the document with status `Pending Review`, logs an `ActivityLog` entry, and dispatches an email (or logs a preview if SMTP is unconfigured).
9. Customer is routed to `/reservation-confirmation`, sees the Reference ID, and can copy it or download a PDF dossier.
10. Customer visits `/track-reservation` and enters both the Reference ID and email/phone to view masked details, the status timeline, and host messages—or to request a modification or cancellation.
11. Admin reviews the inquiry in `/admin/reservations` and updates the status (e.g., `Confirmed`, `Modification Requested`, `Declined`) or approves a modification.
12. Customer refreshes `/track-reservation` and sees the updated MongoDB status and host message immediately.

### Admin Workflow
1. Team member opens `/admin/login` and submits credentials (`POST /api/auth/login`).
2. `ProtectedRoute.jsx` verifies the JWT via `GET /api/auth/me` and grants access to `AdminLayout`.
3. Admin checks `/admin` for today's service sheet, pending inquiry counts, and recent submissions.
4. Admin opens `/admin/reservations` to switch between List and Daily/Weekly/Monthly Calendar views, filter by status/date/party size, inspect conflict alerts, confirm/decline bookings, suggest alternative dates/times, or approve/reject modification requests.
5. Admin uses `/admin/menu` to add, edit, upload images for, toggle availability on, or delete dishes—updates reflect immediately on `/menu`.
6. Admin moderates guest submissions in `/admin/reviews`, inspects repeat guests in `/admin/customers`, views database aggregations in `/admin/analytics`, and manages capacity/holidays/subscribers/logs in `/admin/settings`.

---

## 9. System Architecture

```mermaid
flowchart TD
    A[Customer / Restaurant Admin Browser] -->|HTTP / UI Interaction| B[React 18 + Vite SPA]
    B -->|Axios REST Requests + JWT Bearer / Cookie| C[Express.js Middleware: Helmet, CORS, Rate Limiters, Auth]
    C --> D[Route Controllers & Services: Reference ID, Conflict Check, Priority, Email]
    D -->|Mongoose ODM Queries & Aggregations| E[(MongoDB Database)]
    E -->|Documents & Metrics| D
    D -->|Sanitized JSON / CSV / Status| C
    C -->|HTTP Response| B
```

### Architecture Layers
- **Presentation Layer (`client/`):** React components, context providers (`AuthContext`, `ToastContext`, `ThemeContext`), Axios service layer (`api.js`), and client-side PDF generation (`jspdf`).
- **API & Security Layer (`server/middleware/` & `server/routes/`):** Helmet security headers, strict CORS origin checking, API/auth/tracking rate limiters, JWT verification (`protectAdmin`), role authorization (`requireRole`), and centralized error handling.
- **Business Logic Layer (`server/controllers/` & `server/services/`):** Input sanitization, two-factor customer verification, unique Reference ID generation, capacity conflict calculation, smart alternative date/time suggestions, priority tagging, and optional Nodemailer/Cloudinary hooks.
- **Persistence Layer (`server/models/`):** Seven Mongoose schemas enforcing types, enums, defaults, indexes, and pre-save password hashing (`Admin`).

---

## 10. Project Folder Structure

Actual structure inside `urban-spoon/`:

```text
urban-spoon/
├── .env.example                        # Sample environment variables template
├── .gitignore                          # Excludes .env, node_modules, dist, uploads, .mongodb_data
├── package.json                        # Root convenience scripts
├── README.md                           # Project documentation
├── client/                             # React + Vite frontend
│   ├── index.html                      # Entry HTML with Google Fonts
│   ├── package.json                    # Frontend dependencies & scripts
│   ├── postcss.config.js               # PostCSS config
│   ├── tailwind.config.js              # Custom Midnight Plum / Porcelain / Chartreuse theme
│   ├── vite.config.js                  # Vite + @vitejs/plugin-react configuration
│   ├── public/
│   │   └── images/                     # Local editorial photography & SVG illustrations (9 files)
│   └── src/
│       ├── App.jsx                     # Public & protected admin route definitions
│       ├── main.jsx                    # React 18 root mount
│       ├── components/
│       │   ├── BackToTop.jsx           # Scroll-to-top button
│       │   ├── CustomCursor.jsx        # Desktop-only subtle cursor
│       │   ├── DishModal.jsx           # Detailed dish editorial modal
│       │   ├── EditorialSkeleton.jsx   # Loading skeleton placeholders
│       │   ├── Footer.jsx              # Footer + working newsletter signup + policy modal
│       │   ├── Navbar.jsx              # Scroll-aware header + mobile drawer
│       │   ├── ProtectedRoute.jsx      # Admin session route guard
│       │   └── StatusBadge.jsx         # Status indicator badge for all 6 statuses
│       ├── context/
│       │   ├── AuthContext.jsx         # Admin authentication state
│       │   ├── ThemeContext.jsx        # Midnight Plum / Warm Porcelain contrast toggle
│       │   └── ToastContext.jsx        # Global toast notification queue
│       ├── layouts/
│       │   ├── AdminLayout.jsx         # Admin sidebar, mobile drawer & notification bell
│       │   └── PublicLayout.jsx        # Public wrapper with Navbar, grain, cursor, Footer
│       ├── pages/
│       │   ├── HomePage.jsx            # Editorial landing page & live previews
│       │   ├── MenuPage.jsx            # Full filterable menu
│       │   ├── AboutPage.jsx           # Story & team page
│       │   ├── ExperiencesPage.jsx     # Private dining & gathering spaces
│       │   ├── ContactPage.jsx         # Bengaluru location, hours & host contact
│       │   ├── ReservePage.jsx         # 6-step smart table inquiry form
│       │   ├── ReservationConfirmationPage.jsx # Reference ID display & PDF export
│       │   ├── TrackReservationPage.jsx        # 2FA tracker, history, modify & cancel
│       │   ├── FeedbackPage.jsx        # Multi-rating guest feedback form
│       │   ├── NotFoundPage.jsx        # 404 page
│       │   └── admin/
│       │       ├── AdminLoginPage.jsx        # Admin sign-in
│       │       ├── AdminOverviewPage.jsx     # KPIs, today's tables & demand chart
│       │       ├── AdminReservationsPage.jsx # List/Calendar, conflicts, status & mods
│       │       ├── AdminMenuPage.jsx         # Menu CRUD & image upload
│       │       ├── AdminCustomersPage.jsx    # Aggregated customer directory
│       │       ├── AdminReviewsPage.jsx      # Review approval/hiding/deletion
│       │       ├── AdminAnalyticsPage.jsx    # Trends, days, slots, party sizes & categories
│       │       └── AdminSettingsPage.jsx     # Capacity rules, newsletter export & audit log
│       ├── services/
│       │   └── api.js                  # Axios client & domain API wrappers
│       ├── styles/
│       │   └── index.css               # Tailwind base, grain texture, custom utilities
│       └── utils/
│           └── currency.js             # INR (₹) currency formatter
└── server/                             # Node.js + Express backend
    ├── package.json                    # Backend dependencies & scripts
    ├── server.js                       # Express app entrypoint & middleware wiring
    ├── config/
    │   └── db.js                       # Mongoose connection helper
    ├── controllers/
    │   ├── adminReservationController.js # Overview, list, calendar, status, mods, analytics, CSV
    │   ├── authController.js           # Login, logout, current admin session
    │   ├── menuController.js           # Public menu query, admin CRUD & image upload
    │   ├── newsletterController.js     # Subscribe, list, CSV export
    │   ├── reservationController.js    # Availability, create, 2FA track, modify, cancel, history
    │   ├── reviewController.js         # Approved reviews, submit, admin moderation
    │   └── settingsController.js       # Capacity settings, activity logs, customer directory
    ├── middleware/
    │   ├── authMiddleware.js           # JWT verification & role checks
    │   ├── errorHandler.js             # 404 & centralized error handler
    │   └── rateLimiters.js             # General, auth & tracking rate limits
    ├── models/
    │   ├── ActivityLog.js
    │   ├── Admin.js
    │   ├── MenuItem.js
    │   ├── Newsletter.js
    │   ├── Reservation.js
    │   ├── RestaurantSettings.js
    │   └── Review.js
    ├── routes/
    │   ├── adminMiscRoutes.js
    │   ├── adminReservationRoutes.js
    │   ├── authRoutes.js
    │   ├── menuRoutes.js
    │   ├── newsletterRoutes.js
    │   ├── reservationRoutes.js
    │   └── reviewRoutes.js
    ├── scripts/
    │   ├── createAdmin.js              # CLI script to create/update superadmin
    │   └── seed.js                     # Seeds menu, reviews, demo reservations, settings & admin
    ├── services/
    │   ├── conflictService.js          # Capacity, closed dates, cutoffs & alt suggestions
    │   ├── emailService.js             # Nodemailer templates & console fallback
    │   ├── priorityService.js          # Computes priority badges for inquiries
    │   └── referenceIdService.js       # Unique US-YYYY-XXXXXX generator
    └── utils/
        └── sanitize.js                 # Text sanitization, email/phone normalization & masking
```

---

## 11. Database Design

### 1. `Reservation` (`server/models/Reservation.js`)

| Field Name | Data Type | Description |
| :--- | :--- | :--- |
| `referenceId` | String (Unique, Uppercase) | Backend-generated unique ID (`US-YYYY-XXXXXX`) |
| `customerName` | String | Guest full name |
| `phone` | String | Guest contact phone |
| `email` | String (Lowercase) | Guest email address |
| `reservationDate` | String (`YYYY-MM-DD`) | Canonical dining date |
| `preferredTime` | String (`HH:mm`) | Requested seating slot |
| `guestCount` | Number (1–30) | Party size |
| `occasion` | String (Enum) | `Birthday`, `Anniversary`, `Family gathering`, `Business dinner`, `Casual dining`, `Celebration`, `Surprise`, `Other` |
| `celebrationDetails` | String | Optional celebration notes |
| `seatingPreference` | String (Enum) | `Indoor`, `Outdoor`, `Window`, `Quiet area`, `No preference` |
| `dietaryRequirements` | String | Guest allergies or dietary notes |
| `specialRequests` | String | Additional dining room requests |
| `status` | String (Enum) | `Pending Review`, `Confirmed`, `Modification Requested`, `Declined`, `Cancelled`, `Completed` |
| `adminMessage` | String | Host message visible to customer on tracker & email |
| `adminNotes` | String | Internal host notes (never exposed publicly) |
| `suggestedAlternatives` | Object | `{ dates: [String], times: [String], note: String }` |
| `statusHistory` | Array of Objects | `{ status, note, updatedBy, timestamp }` |
| `modificationRequests` | Array of Subdocuments | Requested date/time/guests/seating/requests, `reason`, `status` (`Pending`/`Approved`/`Rejected`), `adminResponse` |
| `cancellationRequest` | Object | `{ requested, reason, requestedAt }` |
| `createdAt` / `updatedAt` | Date | Automatic Mongoose timestamps |

### 2. `MenuItem` (`server/models/MenuItem.js`)

| Field Name | Data Type | Description |
| :--- | :--- | :--- |
| `name` | String | Dish title |
| `slug` | String | Auto-generated URL-friendly slug |
| `description` | String | Dish description |
| `price` | Number | Price in INR (`₹`) |
| `category` | String (Enum) | `Starters`, `Main Course`, `Desserts`, `Drinks` |
| `image` | String | Local `/images/...`, `/uploads/...`, or Cloudinary URL |
| `ingredients` | `[String]` | Key ingredients list |
| `allergens` | `[String]` | Declared allergens |
| `dietaryTags` | `[String]` (Enum) | `Vegetarian`, `Vegan`, `Non-Vegetarian`, `Gluten-Free`, `Dairy-Free`, `Nut-Free` |
| `spiceLevel` | String (Enum) | `None`, `Mild`, `Medium`, `Fiery` |
| `preparationTime` | Number | Preparation minutes |
| `availability` | Boolean | Whether dish is available tonight |
| `isPopular` | Boolean | Featured in popular/signature dishes |
| `isChefSpecial` | Boolean | Highlighted under Chef Specials |
| `isNewDish` | Boolean | Marked with New badge |
| `popularityScore` | Number | Sorting weight for popular ordering |

### 3. `Admin` (`server/models/Admin.js`)

| Field Name | Data Type | Description |
| :--- | :--- | :--- |
| `name` | String | Team member display name |
| `email` | String (Unique, Lowercase) | Login email |
| `password` | String (Select: false) | Bcrypt-hashed password (salt rounds: 12) |
| `role` | String (Enum) | `superadmin`, `manager`, `host` |
| `lastLogin` | Date | Timestamp of most recent sign-in |

### 4. `Review` (`server/models/Review.js`)

| Field Name | Data Type | Description |
| :--- | :--- | :--- |
| `customerName` | String | Reviewer name |
| `email` | String (Lowercase) | Reviewer email (hidden in public GET response) |
| `reservationReference` | String (Uppercase) | Optional linked reservation Reference ID |
| `rating` | Number (1–5) | Overall computed star score |
| `ratingsBreakdown` | Object | `{ food, service, ambience, overall }` (1–5 each) |
| `category` | String (Enum) | `Food`, `Service`, `Ambience`, `Overall Experience` |
| `message` | String | Review text |
| `approved` | Boolean | Controls public visibility on homepage |
| `isDemo` | Boolean | Flags seeded sample reviews |

### 5. `Newsletter` (`server/models/Newsletter.js`)

| Field Name | Data Type | Description |
| :--- | :--- | :--- |
| `email` | String (Unique, Lowercase) | Subscriber email |
| `subscribedAt` | Date | Subscription timestamp |
| `status` | String (Enum) | `active`, `unsubscribed` |

### 6. `ActivityLog` (`server/models/ActivityLog.js`)

| Field Name | Data Type | Description |
| :--- | :--- | :--- |
| `adminId` | ObjectId (`Admin` ref) | Admin who performed action (optional for guest events) |
| `adminName` | String | Actor label (`Guest Portal` or admin name) |
| `action` | String | Action code (e.g. `STATUS_UPDATED`, `MENU_ITEM_CREATED`) |
| `reservationId` | ObjectId (`Reservation` ref) | Linked reservation when applicable |
| `referenceId` | String | Linked Reference ID when applicable |
| `details` | String | Human-readable audit description |
| `timestamp` | Date | Event timestamp |

### 7. `RestaurantSettings` (`server/models/RestaurantSettings.js`)

| Field Name | Data Type | Description |
| :--- | :--- | :--- |
| `singletonKey` | String (Unique) | Fixed key `'default'` for singleton settings document |
| `maxSeatingCapacity` | Number | Total dining room seats (default `68`) |
| `maxGuestsPerSlot` | Number | Maximum guests accepted per slot (default `22`) |
| `availableTimeSlots` | `[String]` | Active dining slots (`17:30` to `22:00`) |
| `bookingCutoffHours` | Number | Minimum advance hours for same-day requests |
| `closedDates` | `[String]` | Closed `YYYY-MM-DD` dates |
| `holidays` | Array | `[{ date, reason }]` |

---

## 12. API Documentation

Base URL: `/api`

### Authentication & Health

| Method | Endpoint | Description | Authentication |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Server health check | Public |
| `POST` | `/api/auth/login` | Authenticate admin and issue JWT + cookie | Public (Rate limited) |
| `POST` | `/api/auth/logout` | Clear admin auth cookie | Public |
| `GET` | `/api/auth/me` | Return authenticated admin profile | Admin JWT |

### Customer Reservations, Tracking, Modification & Cancellation

| Method | Endpoint | Description | Authentication |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/reservations/availability` | Slot capacity & open-date suggestions (`?date=&guests=&time=`) | Public |
| `POST` | `/api/reservations` | Submit table inquiry & generate unique `referenceId` | Public |
| `GET` | `/api/reservations/track` | Verify `referenceId` + email/phone and return masked inquiry | Public (2FA + Rate limited) |
| `POST` | `/api/reservations/modify` | Submit customer modification request | Public (2FA + Rate limited) |
| `POST` | `/api/reservations/cancel` | Cancel active inquiry and record reason | Public (2FA + Rate limited) |
| `GET` | `/api/reservations/history` | List masked past/upcoming bookings by email or phone | Public (Rate limited) |

### Menu, Reviews & Newsletter

| Method | Endpoint | Description | Authentication |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/menu` | List dishes with category, dietary, allergen, search & sort filters | Public |
| `GET` | `/api/menu/:id` | Get single dish details | Public |
| `GET` | `/api/reviews` | Get approved public reviews | Public |
| `POST` | `/api/reviews` | Submit customer feedback (queued with `approved: false`) | Public |
| `POST` | `/api/newsletter/subscribe` | Subscribe email (rejects active duplicates with `409`) | Public |

### Admin Management Endpoints

| Method | Endpoint | Description | Authentication |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/reservations/overview` | Live counts, today's service sheet, upcoming & recent inquiries | Admin JWT |
| `GET` | `/api/admin/reservations/calendar` | Reservations in date window (`?start=&end=`) | Admin JWT |
| `GET` | `/api/admin/reservations/analytics` | Real DB inquiry trends, popular days/times, rates & categories | Admin JWT |
| `GET` | `/api/admin/reservations/export` | Download all reservations as CSV | Admin JWT |
| `GET` | `/api/admin/reservations` | Search, filter, sort & paginate inquiries with conflict flags | Admin JWT |
| `GET` | `/api/admin/reservations/:id` | Single inquiry dossier + conflict report | Admin JWT |
| `PATCH` | `/api/admin/reservations/:id/status` | Update status, host message, notes & suggested alternatives | Admin JWT |
| `PATCH` | `/api/admin/reservations/:id/modification` | Approve or reject pending modification request | Admin JWT |
| `PATCH` | `/api/admin/reservations/:id` | Edit booking details or host notes | Admin JWT |
| `DELETE` | `/api/admin/reservations/:id` | Delete reservation record | Admin JWT (`superadmin` / `manager`) |
| `POST` | `/api/admin/menu/upload` | Upload dish image (Cloudinary or local `server/uploads/`) | Admin JWT |
| `POST` | `/api/admin/menu` | Create menu item | Admin JWT |
| `PUT` | `/api/admin/menu/:id` | Update menu item | Admin JWT |
| `DELETE` | `/api/admin/menu/:id` | Delete menu item | Admin JWT |
| `GET` | `/api/admin/reviews` | List all reviews (approved + pending) | Admin JWT |
| `PATCH` | `/api/admin/reviews/:id` | Approve or hide a review | Admin JWT |
| `DELETE` | `/api/admin/reviews/:id` | Delete a review | Admin JWT |
| `GET` | `/api/admin/newsletter` | List newsletter subscribers | Admin JWT |
| `GET` | `/api/admin/newsletter/export` | Export subscribers CSV | Admin JWT |
| `GET` | `/api/admin/settings` | Get capacity & closed-date configuration | Admin JWT |
| `PUT` | `/api/admin/settings` | Update capacity, slots, cutoff & closed dates | Admin JWT |
| `GET` | `/api/admin/logs` | View latest 80 audit log entries | Admin JWT |
| `GET` | `/api/admin/customers` | Aggregated customer directory from reservations | Admin JWT |

### Example JSON Payloads

**Create Reservation (`POST /api/reservations`)**
```json
{
  "customerName": "Nadia Kulkarni",
  "email": "nadia@sterlingstudio.co",
  "phone": "+91 98450 21480",
  "reservationDate": "2026-12-05",
  "preferredTime": "19:30",
  "guestCount": 4,
  "occasion": "Anniversary",
  "celebrationDetails": "Window table if available",
  "seatingPreference": "Window",
  "dietaryRequirements": "1 guest dairy-free",
  "specialRequests": "Quiet corner table"
}
```

**Response (`201 Created`)**
```json
{
  "message": "Your table inquiry has been received.",
  "reservation": {
    "referenceId": "US-2026-A7K92X",
    "customerName": "Nadia Kulkarni",
    "maskedEmail": "na***@sterlingstudio.co",
    "maskedPhone": "***-***-1480",
    "reservationDate": "2026-12-05",
    "preferredTime": "19:30",
    "guestCount": 4,
    "occasion": "Anniversary",
    "seatingPreference": "Window",
    "status": "Pending Review"
  },
  "availabilityNote": null,
  "emailDispatched": false
}
```

**Error Handling & Validation:** Invalid emails, past dates, closed dates, or missing fields return `400 Bad Request` with descriptive `{ "message": "..." }` JSON (and alternative date/time suggestions when closed or outside service hours). Failed tracking verification returns `404` without revealing whether the Reference ID exists.

---

## 13. Reservation Status System

```mermaid
stateDiagram-v2
    [*] --> PendingReview: Inquiry Submitted (US-YYYY-XXXXXX)
    PendingReview --> Confirmed: Admin Confirms Table
    PendingReview --> ModificationRequested: Admin or Guest Requests Change
    PendingReview --> Declined: Admin Declines
    PendingReview --> Cancelled: Guest Cancels
    Confirmed --> ModificationRequested: Guest Requests Change
    ModificationRequested --> Confirmed: Admin Approves Modification
    ModificationRequested --> PendingReview: Admin Rejects Modification
    Confirmed --> Completed: Dining Service Completed
    Confirmed --> Cancelled: Guest or Admin Cancels
```

| Status | Meaning |
| :--- | :--- |
| `Pending Review` | Inquiry logged and awaiting host confirmation. |
| `Confirmed` | Table assigned and confirmed for the requested date and time. |
| `Modification Requested` | Either the guest asked for a date/time/party change or the host suggested an alternative. |
| `Declined` | Unable to accommodate the requested slot; customer can review suggested alternatives. |
| `Cancelled` | Cancelled by the guest or host while retaining the historical record. |
| `Completed` | Guest has dined and service is finished. |

---

## 14. Security Implementation

- **Password Hashing:** `Admin` model hashes passwords on save using `bcryptjs` with 12 salt rounds (`password` has `select: false`).
- **JWT + Cookie Authentication:** `/api/auth/login` issues a signed JWT (verified via `Authorization: Bearer` header or `httpOnly`, `sameSite: 'lax'` cookie `us_admin_token`).
- **Role-Based Route Protection:** All `/api/admin/*` endpoints require `protectAdmin`; destructive reservation deletion additionally enforces `requireRole('superadmin', 'manager')`.
- **Two-Factor Inquiry Tracking:** `/api/reservations/track`, `/modify`, and `/cancel` require both `referenceId` and a matching email or phone number (`verifyCustomerFactor`), returning masked contact info and stripping private `adminNotes`.
- **Input Sanitization & Validation:** `server/utils/sanitize.js` strips angle brackets/control characters, validates email and `YYYY-MM-DD` date formats, and normalizes phone inputs.
- **Rate Limiting & HTTP Security:** Configured with `helmet()`, origin-checked `cors()`, and three `express-rate-limit` tiers (`apiLimiter`, `authLimiter`, `trackingLimiter`).
- **Secrets Isolation:** `.env`, `server/.env`, and `client/.env` are ignored in `.gitignore`.

---

## 15. Installation and Setup

### Step 1: Prerequisites
- **Node.js** (v18+ recommended; tested on Node v24) and **npm**
- **MongoDB Atlas** URI or local **MongoDB Community Server**
- **Git** and **VS Code**

### Step 2: Clone the Repository
```bash
git clone https://github.com/mahalaxmis2006/urban-spoon.git
```

### Step 3: Move Into the Project Directory
```bash
cd urban-spoon
```

### Step 4: Install Backend Dependencies
```bash
npm --prefix server install
```

### Step 5: Install Frontend Dependencies
```bash
npm --prefix client install
```
*(Or run `npm run install:all` from the root directory.)*

### Step 6: Create Environment Configuration
Copy `.env.example` values into `server/.env` and `client/.env`:
```env
# server/.env
PORT=5000
NODE_ENV=development
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=replace_with_a_long_random_secret_string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
ADMIN_NAME=Elena Vance
ADMIN_EMAIL=admin@urbanspoon.studio
ADMIN_PASSWORD=replace_with_strong_admin_password
```
```env
# client/.env
VITE_API_URL=http://localhost:5000/api
```

### Step 7: Configure MongoDB and Seed Initial Data
Make sure MongoDB is running locally on `127.0.0.1:27017` (or set your MongoDB Atlas connection string in `server/.env`), then seed the sample menu, demo reviews, settings, admin account, and demo reservations:
```bash
npm --prefix server run seed
```

### Step 8: Start Both Frontend and Backend Together
From `urban-spoon/`, start both the Express server and Vite dev server with one command:
```bash
npm run dev
```

*(Or start them separately in two terminals using `npm run dev:server` and `npm run dev:client`.)*

### Step 9: Open in Browser
Visit `http://localhost:5173` for the public website and `http://localhost:5173/admin/login` for the admin console.

---

## 16. Environment Variables

| Variable | Purpose | Example |
| :--- | :--- | :--- |
| `PORT` | Backend Express server port | `5000` |
| `NODE_ENV` | Runtime environment (`development` / `production`) | `development` |
| `MONGODB_URI` | MongoDB Atlas or local connection URI | `mongodb://127.0.0.1:27017/urban_spoon` |
| `JWT_SECRET` | Secret key for signing JWT tokens | `your_long_random_jwt_secret` |
| `JWT_EXPIRES_IN` | JWT validity duration | `7d` |
| `CLIENT_URL` | Allowed CORS frontend origin(s) | `http://localhost:5173` |
| `ADMIN_NAME` | Default admin name for seed/create-admin scripts | `Elena Vance` |
| `ADMIN_EMAIL` | Default admin email for seed/create-admin scripts | `admin@urbanspoon.studio` |
| `ADMIN_PASSWORD` | Initial admin password for seed/create-admin scripts | `your_admin_password` |
| `SMTP_HOST` | Optional SMTP host for live email dispatch | `smtp.example.com` |
| `SMTP_PORT` | Optional SMTP port | `587` |
| `SMTP_SECURE` | Optional TLS flag (`true` / `false`) | `false` |
| `SMTP_USER` | Optional SMTP username | `your_smtp_user` |
| `SMTP_PASS` | Optional SMTP password | `your_smtp_password` |
| `EMAIL_FROM` | Sender header for confirmation emails | `"Urban Spoon <concierge@urbanspoon.studio>"` |
| `CLOUDINARY_CLOUD_NAME` | Optional Cloudinary cloud name for dish uploads | `your_cloud_name` |
| `CLOUDINARY_API_KEY` | Optional Cloudinary API key | `your_api_key` |
| `CLOUDINARY_API_SECRET` | Optional Cloudinary API secret | `your_api_secret` |
| `VITE_API_URL` | Backend REST API URL read by Vite frontend | `http://localhost:5000/api` |

> **Security Note:** Never commit `.env`, `server/.env`, or `client/.env` to GitHub. Keep real database URIs, JWT secrets, SMTP passwords, and admin passwords out of version control.

---

## 17. Running the Application

### Single Command (Recommended)
Run both the backend API (`5000`) and Vite React frontend (`5173`) concurrently from `urban-spoon/`:
```bash
npm run dev
```

### Separate Terminals (Optional)
Run the backend and frontend individually from `urban-spoon/`:

- **Terminal 1 — Backend API (`server/`):**
  ```bash
  npm run dev:server
  ```
  *Successful startup output:*
  ```text
  MongoDB connected: 127.0.0.1/urban_spoon
  Urban Spoon API server listening on port 5000
  ```

- **Terminal 2 — Frontend Vite Dev Server (`client/`):**
  ```bash
  npm run dev:client
  ```
  *Successful startup output:*
  ```text
  VITE v7.x.x ready
  Local: http://localhost:5173/
  ```

- **Troubleshooting Tips:**
  - If `seed` fails with `ETIMEDOUT 127.0.0.1:27017`, confirm your local `mongod` service is running or update `MONGODB_URI` in `server/.env` to MongoDB Atlas.
  - On Windows PowerShell where script execution policy blocks `npm.ps1`, use `npm.cmd` (e.g., `npm.cmd run dev:client`).

---

## 18. Testing and Verification

### Automated & CLI Checks Executed
- **Frontend Production Build (`npm --prefix client run build`):** Built cleanly with `@vitejs/plugin-react` (`2262` modules transformed, producing `dist/`).
- **Database Seeding (`npm --prefix server run seed`):** Connected to MongoDB (`127.0.0.1/urban_spoon`) and seeded 12 INR-priced dishes, 4 demo reviews, 6 demo reservations, newsletter entries, activity logs, and default settings.
- **API & Auth Integration Verification:** Executed a 14-check Node verification script against the live Express server and MongoDB covering `/api/health`, `/api/menu`, `/api/reviews`, duplicate newsletter `409` rejection, slot availability, reservation creation & `US-2026-XXXXXX` generation, 2FA tracking rejection/success, modification requests, history lookup, unauthenticated admin `401` guard, JWT login, admin modification approval, guest cancellation, menu CRUD, analytics, customers, settings, and activity logs.

### Manual Browser & Responsive Testing Checklist
- [ ] Homepage sections render cleanly across desktop, tablet, and mobile without horizontal overflow.
- [ ] Navbar transitions on scroll and mobile drawer opens/closes properly.
- [ ] `/menu` search suggestions, category tabs, dietary filters, allergen exclusions, price sorting, and `DishModal` work in the browser.
- [ ] `/reserve` 6-step validation, slot selection, submission, and `/reservation-confirmation` copy/PDF download work end-to-end.
- [ ] `/track-reservation` verifies Reference ID + email/phone, displays the status timeline, and submits modification/cancellation requests.
- [ ] `/admin` login, overview charts, Daily/Weekly/Monthly calendar, conflict alerts, menu image upload, review moderation, and CSV exports work cleanly on desktop and mobile.

---

## 19. Screenshots

Curated dish and dining room assets used in the application are stored in `client/public/images/`. Dedicated full-page UI screenshots can be captured and placed under `docs/screenshots/` to replace the placeholders below:

| View | Description | Screenshot Path |
| :--- | :--- | :--- |
| Homepage | Asymmetrical hero, signature collage & menu preview | `docs/screenshots/homepage.png` *(pending capture)* |
| Menu Page | Sticky filters, INR pricing & dish detail modal | `docs/screenshots/menu.png` *(pending capture)* |
| Reservation Form | 6-step smart table inquiry with slot availability | `docs/screenshots/reserve.png` *(pending capture)* |
| Confirmation Dossier | Unique Reference ID & PDF download | `docs/screenshots/confirmation.png` *(pending capture)* |
| Inquiry Tracker | 2FA verification, timeline & modification form | `docs/screenshots/tracker.png` *(pending capture)* |
| Admin Login | Protected team sign-in screen | `docs/screenshots/admin-login.png` *(pending capture)* |
| Admin Dashboard | Overview KPIs, calendar view & conflict alerts | `docs/screenshots/admin-dashboard.png` *(pending capture)* |
| Menu Management | Dish CRUD modal & image uploader | `docs/screenshots/admin-menu.png` *(pending capture)* |
| Mobile Layout | Responsive navigation drawer & mobile forms | `docs/screenshots/mobile-view.png` *(pending capture)* |

---

## 20. Challenges and Learnings

- **Connecting React Multi-Step State with Live Server Availability:** Passing date, party size, and slot state cleanly between steps while querying `/api/reservations/availability` taught careful handling of loading states and avoiding stale step validation.
- **Unique Reference IDs Without Frontend Trust:** Generating `US-YYYY-XXXXXX` exclusively on the server using `crypto.randomBytes` with database collision checks ensured IDs remain unpredictable and unique.
- **Protecting Guest Privacy During Lookup:** Designing two-factor lookup (`referenceId` + email or phone digit matching) and masking contact details before returning JSON clarified the difference between public read endpoints and admin projections (`adminNotes` omitted on public responses).
- **Slot Capacity & Conflict Computation:** Aggregating active booking headcounts per slot against `RestaurantSettings` made it clear how business rules (`Pending Review`, `Confirmed`, `Modification Requested` vs. `Cancelled`/`Declined`) affect real availability.
- **Vite JSX Runtime Configuration:** Diagnosing a missing `vite.config.js` (`React is not defined` runtime error) reinforced how `@vitejs/plugin-react` wires automatic `react/jsx-runtime` transforms in both dev and production builds.
- **INR Formatting & PDF Font Compatibility:** Using `en-IN` number formatting across UI components while keeping standard ASCII text (`Rs.`/address formatting) in `jsPDF` avoided encoding glitches in generated PDFs.

---

## 21. Future Enhancements

*(These items are not yet implemented in the codebase and are planned as future enhancements.)*

- Real-time WebSocket push notifications (Socket.io) so new guest inquiries appear in the admin console without polling.
- Online advance deposit or tasting-menu pre-payment integration (Razorpay / Stripe).
- QR code generation on confirmation PDFs for instant host check-in at the door.
- Floor-plan visual table map assignment (drag-and-drop table allocation per seating zone).
- Automated scheduled SMS / WhatsApp / email dining reminders before service.
- Multi-branch outlet switching and staff permission granularity.

---

## 22. Contribution and Project Information

- **Project Type:** Full-Stack MERN Web Application
- **Context:** Internship Development Project (Sysslan IT Solutions MERN Stack Task List + extended reservation & admin workflows)
- **Version Control:** Managed with Git and hosted on GitHub (`https://github.com/mahalaxmis2006/urban-spoon.git`)
- **License:** Provided for educational and internship portfolio demonstration.
