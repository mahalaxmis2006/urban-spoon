# URBAN SPOON — Culinary Experiences

Full-stack contemporary restaurant platform built with the **MERN** stack (MongoDB, Express.js, React, Node.js), featuring a Midnight Plum (`#211421`), Warm Porcelain (`#F1EBDD`), and Electric Chartreuse (`#D6FF52`) editorial design system.

## Core Capabilities

- **Editorial Public Website**: Asymmetrical homepage, interactive seasonal menu with dietary/allergen filtering and dish detail modals, story & private dining pages, approved guest review carousel, and newsletter dispatch signup.
- **6-Step Smart Table Inquiry System (`/reserve`)**: Live slot & capacity checking, smart alternative date/time suggestions, celebration & dietary preferences, and backend-generated cryptographically unique Reference IDs (`US-YYYY-XXXXXX`).
- **Confirmation & PDF Dossier (`/reservation-confirmation`)**: Copyable Reference ID and client-side PDF download.
- **Two-Factor Inquiry Tracker (`/track-reservation`)**: Requires Reference ID + verified email or phone match. Includes live status timeline, host notes, suggested alternative slots, modification requests, cancellation workflow, and full reservation history lookup.
- **Guest Feedback (`/feedback`)**: Multi-category ratings (Food, Service, Ambience, Overall) moderated in the Admin Console.
- **Protected Admin Console (`/admin`)**: JWT + bcrypt role-based auth, real-time overview KPIs, reservations list & Daily/Weekly/Monthly calendar, slot conflict detection, priority labels, CSV export, full Menu CRUD with image upload (local or Cloudinary), customer directory, review moderation, analytics charts, capacity & closed-date settings, newsletter export, and audit activity log.

## Project Structure

```text
├── client/                 # React + Vite + Tailwind CSS + Framer Motion
│   ├── public/images/      # Local editorial photography & dish visuals
│   └── src/
│       ├── components/     # Navbar, Footer, DishModal, StatusBadge, Cursor
│       ├── context/        # AuthContext, ToastContext, ThemeContext
│       ├── layouts/        # PublicLayout, AdminLayout
│       ├── pages/          # Public & Admin pages
│       ├── services/       # Axios API wrapper
│       └── styles/         # Design tokens & editorial CSS
├── server/                 # Node.js + Express + Mongoose REST API
│   ├── config/             # Database connection
│   ├── controllers/        # Route handlers
│   ├── middleware/         # JWT auth, rate limiters, error handler
│   ├── models/             # Reservation, MenuItem, Admin, Review, Newsletter, ActivityLog, RestaurantSettings
│   ├── routes/             # REST endpoints
│   ├── scripts/            # seed.js & createAdmin.js
│   ├── services/           # referenceIdService, conflictService, emailService, priorityService
│   └── utils/              # Input sanitization & PII masking
└── .env.example
```

## Setup & Running Locally

1. **Install dependencies**:
   ```bash
   npm run install:all
   ```

2. **Configure environment variables**:
   - Copy `.env.example` into `server/.env` and `client/.env`.
   - Set `MONGODB_URI` (MongoDB Atlas or local `mongodb://127.0.0.1:27017/urban_spoon`) and `JWT_SECRET`.
   - Optional: configure `SMTP_*` for live emails and `CLOUDINARY_*` for cloud image hosting.

3. **Seed sample menu, reviews, demo reservations & admin account**:
   ```bash
   npm --prefix server run seed
   ```
   Or create/update an admin manually:
   ```bash
   npm --prefix server run create-admin
   ```

4. **Start backend and frontend**:
   ```bash
   npm run dev:server
   npm run dev:client
   ```

## Seeded Demo Credentials & Tracking IDs

- **Admin Login**: `admin@urbanspoon.studio` / `UrbanSpoonAdmin!2026` (configured via `server/.env`)
- **Demo Tracking Lookups**:
  - `US-2026-A7K92X` + `nadia@sterlingstudio.co` (`Confirmed`)
  - `US-2026-M4P81Q` + `marcus.h@ateliermail.com` (`Pending Review`)
  - `US-2026-R9T35B` + `sora@takahashidesign.jp` (`Modification Requested`)
