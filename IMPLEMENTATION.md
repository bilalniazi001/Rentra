# Rentra — Phase-by-Phase Implementation Reference

**Project:** Rentra Fleet Management & Car Rental Platform  
**Stack:** Next.js 16 (App Router, TypeScript) · Node.js + Express v5 · Drizzle ORM · PostgreSQL · Tailwind CSS v4  
**Last Updated:** July 2026

---

## Overview

Rentra is a dual-purpose platform:
1. **Customer-facing website** — Premium car rental booking experience (browse fleet, book vehicles, track rentals)
2. **Admin back-office SaaS** — Complete fleet management system (bookings, finance, HR, maintenance, telematics)

Roles supported: `ADMIN`, `HR`, `EMPLOYEE`, `DRIVER`, `CUSTOMER`, `OWNER`

---

## Phase 1 — Project Foundation & Backend Setup

### What Was Implemented

**Backend Architecture**
- Node.js + Express v5 server initialized with full middleware stack (CORS, cookie-parser, JSON body parser)
- Environment configuration via `.env` (JWT secret, database URL, port)
- Drizzle ORM connected to PostgreSQL database
- Database connection module (`src/lib/db.js`) with Drizzle query client

**Database Schema** (`src/db/schema.js`)
- Defined all enums: `user_role`, `vehicle_status`, `ownership_type`, `rental_basis`, `booking_status`, `account_type`, `transaction_type`, `transaction_category`
- Tables created: `users`, `vehicle_categories`, `vehicles`, `bookings`, `transactions`, `payrolls`, `owner_settlements`, `maintenance`, `telematics`, `notifications`, `emails`
- Full Drizzle relations defined between all tables

**Authentication System** (`src/controllers/auth.controller.js`)
- `POST /api/auth/register` — Create new user account (bcrypt password hashing)
- `POST /api/auth/login` — Login with email/password, returns JWT token + sets httpOnly cookie
- `POST /api/auth/logout` — Clears session cookie
- `GET /api/auth/me` — Returns authenticated user profile

**Auth Middleware** (`src/middleware/auth.middleware.js`)
- `authenticateToken` — Validates JWT from Authorization header or cookie
- `optionalAuth` — Sets `req.user` if token present but doesn't block unauthenticated requests
- `authorizeRole(roles[])` — Role-based access control guard

**Frontend Foundation**
- Next.js 16 project initialized with App Router, TypeScript, Tailwind CSS v4
- Global layout (`src/app/layout.tsx`) with `AuthProvider` and `Toaster`
- Axios instance (`src/lib/axios.ts`) configured for `localhost:5000/api` with JWT interceptor
- `AuthContext` (`src/context/AuthContext.tsx`) — global auth state, login/logout functions, role-based redirect after login
- `LayoutWrapper` component — routes to correct layout (admin sidebar, customer dashboard, driver portal, owner portal, or public)

---

## Phase 2 — Vehicle & Fleet Management

### What Was Implemented

**Backend — Vehicle Controller** (`src/controllers/vehicle.controller.js`)
- `GET /api/vehicles` — List all vehicles (public/admin aware via `optionalAuth`)
- `GET /api/vehicles/categories` — List all vehicle categories
- `GET /api/vehicles/:id` — Get single vehicle details
- `POST /api/vehicles` — Create new vehicle (ADMIN/HR only)
- `PUT /api/vehicles/:id` — Update vehicle details (ADMIN/HR only)
- `DELETE /api/vehicles/:id` — Delete vehicle (ADMIN only)
- `PATCH /api/vehicles/:id/status` — Update vehicle status (AVAILABLE/RENTED/MAINTENANCE/OUT_OF_SERVICE)

**Vehicle Data Model**
- Plate number, model, ownership type (COMPANY/BORROWED), status, category
- Technical specs: engine number, chassis number, color, seating capacity, image URL
- Financial rates: daily, weekly, monthly, hourly rate
- Owner linkage (for BORROWED vehicles), monthly payout amount
- Insurance expiry and registration renewal date for alerts

**Admin — Vehicles Page** (`/admin/vehicles`)
- Grid layout showing all fleet vehicles with image, plate, status badge
- Add/Edit vehicle modal with 4 sections: Visual & Image, Technical & Identity, Lease & Ownership, Pricing Rates
- File upload for vehicle image via `FileUpload` component
- Owner dropdown (for BORROWED vehicles) pulled from registered owners
- Delete vehicle with confirmation dialog
- Real-time status badges: Optimal (Available), Active (Rented), Offline (Maintenance)

**File Upload System** (`src/controllers/upload.controller.js`)
- `POST /api/uploads/image` — Single image upload (JPG/PNG/WEBP, max 5MB)
- `POST /api/uploads/documents` — Multiple file upload (up to 5 files)
- Files stored in `public/uploads/` with UUID filenames
- Static file serving at `/uploads/*`

**Frontend — FileUpload Component** (`src/components/FileUpload.tsx`)
- Drag-and-drop or click-to-upload
- Preview of uploaded image
- Progress state during upload
- Supports single and multiple file modes

---

## Phase 3 — Booking Lifecycle Management

### What Was Implemented

**Backend — Booking Controller** (`src/controllers/booking.controller.js`)
- `GET /api/bookings` — List bookings (role-filtered: customers see own, owners see their vehicles, admins see all)
- `POST /api/bookings` — Create new booking (DRAFT status), triggers HR email alert and notifications
- `GET /api/bookings/:id` — Get booking details (with authorization check)
- `PUT /api/bookings/:id` — Update booking (ADMIN/HR only)
- `DELETE /api/bookings/:id` — Delete booking (ADMIN/HR only)
- `PATCH /api/bookings/:id/activate` — DRAFT → ACTIVE (marks vehicle as RENTED)
- `PATCH /api/bookings/:id/complete` — ACTIVE → COMPLETED (marks vehicle as AVAILABLE, creates revenue transaction)
- `PATCH /api/bookings/:id/cancel` — Cancel booking (frees vehicle if was RENTED)
- `PATCH /api/bookings/:id/assign-driver` — Assign a driver, sends email + notification to driver and customer
- `POST /api/bookings/:id/payments` — Record a payment transaction for a booking
- `GET /api/bookings/:id/payments` — Get payment history + summary (total due, paid, balance)
- `GET /api/bookings/my-trips` — Driver-specific: get trips assigned to logged-in driver

**Booking Data Model**
- Vehicle + customer + creator linkage
- Rental basis: HOURLY, DAILY, WEEKLY, MONTHLY, MILEAGE, AREA
- Base rate, security deposit, total rent, other liabilities
- Fuel option (SELF/FULL_TO_FULL/COMPANY), driver option (SELF/WITH_DRIVER)
- Client phone, CNIC, address, bank details
- CNIC document URLs (front and back)
- Trip tracking fields: `tripStartedAt`, `pickedUpAt`
- Assigned driver linkage

**Admin — Bookings Page** (`/admin/bookings`)
- Full bookings table with search, status filter tabs (All/Draft/Active/Completed/Cancelled)
- Stats row: total bookings, active count, drafts, completed revenue
- Create booking modal with 3 sections:
  - Client Details: toggle between existing customer dropdown (with auto-fill) and manual entry
  - Vehicle & Schedule: vehicle select with auto rate fill, date picker, rental basis
  - Financial Config: base rate, security deposit, charges, fuel/driver options
  - CNIC document upload (front + back)
- Activate booking button (DRAFT → ACTIVE)
- Manage modal for ACTIVE bookings: assign driver, mark complete, CNIC document preview
- Payment modal: payment history, record new payment with method/reference
- Invoice view + PDF download (jsPDF + html2canvas)
- Cancel booking with reason, delete booking

---

## Phase 4 — HR, Staff & User Management

### What Was Implemented

**Backend — User Controller** (`src/controllers/user.controller.js`)
- `GET /api/users` — All users (ADMIN/HR only)
- `GET /api/users/employees` — Staff only (ADMIN/HR/EMPLOYEE/DRIVER roles)
- `GET /api/users/owners` — OWNER role users
- `GET /api/users/customers` — CUSTOMER role users
- `GET /api/users/:id` — Single user (authenticated)
- `POST /api/users` — Create user with conflict detection on email, CNIC, license number (ADMIN/HR)
- `PUT /api/users/:id` — Update user profile or password (ADMIN/HR)
- `DELETE /api/users/:id` — Delete user (ADMIN only)

**Admin — HR/Staff Page** (`/admin/hr`)
- Staff table with role filter tabs (ALL/ADMIN/HR/EMPLOYEE/DRIVER)
- Search by name, email, or phone
- Stats cards: total staff, driver count, monthly payroll total, unique roles
- Add/Edit staff modal with full fields: name, email, password, role, CNIC, phone, salary
- Driver-specific fields conditionally shown: license number, license expiry with color-coded expiry warning (expired=red, <30 days=amber)
- Delete staff with confirmation
- Password show/hide toggle

**Admin — Drivers Page** (`/admin/drivers`)
- Dedicated view filtered to DRIVER role only
- Driver roster table: identity, license number + expiry, monthly salary, status badge
- Add/Edit driver modal with personal identity and licensing sections
- Delete (decommission) driver with confirmation

**Admin — Users Page** (`/admin/users`)
- Tabbed view: Staff (Employees) | Owners | Customers
- Each tab fetches its respective API endpoint
- Displays contact info, email, phone, role badge

**Admin — Owners Page** (`/admin/owners`)
- Owner list table with profile, contact, CNIC, join date
- Register new owner modal (name, email, phone, CNIC)
- Owner accounts used for linking BORROWED vehicles

---

## Phase 5 — Maintenance & Telematics

### What Was Implemented

**Backend — Maintenance Controller** (`src/controllers/maintenance.controller.js`)
- `GET /api/maintenance` — All maintenance logs (role-filtered: owners see only their vehicles)
- `GET /api/maintenance/status` — Per-vehicle health status (last service date, overdue flag if >90 days)
- `POST /api/maintenance` — Create maintenance log (vehicle set back to AVAILABLE after service)
- `PUT /api/maintenance/:id` — Update maintenance record
- `DELETE /api/maintenance/:id` — Delete record (ADMIN only)

**Admin — Maintenance Page** (`/admin/maintenance`)
- Fleet health overview grid: per-vehicle status cards with HEALTHY/OVERDUE badge, progress bar, last service date
- Service stream sidebar: chronological timeline of all maintenance logs
- New Service Log modal with 3 sections:
  - Node Context: vehicle select, service category (Oil Change/Tyre/Engine/Brakes/Body/Checkup), service date
  - Provider Details: workshop name, mechanic name, next service date
  - Financial Record: total cost, parts replaced

**Telematics System**
- Database table: `telematics` (vehicle ID, lat, lng, speed, fuel level, timestamp — bigserial ID for high volume)
- Admin — Telematics Page (`/admin/telematics`)
  - Leaflet map (dynamically loaded, SSR disabled) showing all fleet vehicles as live markers
  - Real vehicles fetched from API, mapped to simulated GPS coordinates
  - Active bookings cross-referenced to show customer and driver info on markers
  - Simulated speed updates every 3 seconds for RENTED vehicles
  - Floating overlay: "Global Telemetry Stream" badge with vehicle count, uplink status
  - Stats sidebar component with active vehicles count, average speed, fuel level
  - Telematics Map component (`/admin/telematics/components/Map`) — Leaflet with custom markers per vehicle status

**Dashboard Maintenance Alerts** (`/admin/dashboard`)
- Vehicles with insurance expiry or registration renewal within 30 days shown as color-coded alerts
- Red: expired or ≤7 days, Orange: ≤7 days, Amber: ≤30 days
- Sorted by urgency (days remaining ascending)

---

## Phase 6 — Finance, Accounting & Reporting

### What Was Implemented

**Backend — Finance Controller** (`src/controllers/finance.controller.js`)

*Core Finance*
- `GET /api/finance/stats` — Income, expenses, net balance (admin-created transactions only)
- `GET /api/finance/balance` — Raw cash balance (all transactions)
- `GET /api/finance/ledger` — Full transaction ledger with filters (category, date range)
- `POST /api/finance/transactions` — Create manual transaction (DEBIT/CREDIT)
- `POST /api/finance/expense` — Record an expense (auto creates DEBIT transaction)

*Payroll & Settlements*
- `POST /api/finance/payouts/pay` — Pay salary to employee or owner: creates payroll record + DEBIT transaction; validates sufficient balance
- `POST /api/finance/payouts/process` — Batch process monthly owner settlements for all BORROWED vehicles
- `GET /api/finance/settlements` — List owner settlements (OWNER role sees only their own)

*Invoicing*
- `GET /api/finance/bookings/:id/invoice` — Generate invoice data for a booking (customer authorization enforced)

*Financial Reports*
- `GET /api/finance/trial-balance` — All accounts grouped by category with debit/credit totals
- `GET /api/finance/income-statement` — Revenue vs expenses with profit margin (month/year filterable)
- `GET /api/finance/balance-sheet` — Assets (cash, receivables, fleet value), liabilities (owner settlements), equity
- `GET /api/finance/customer-history` — All transactions linked to booking IDs
- `GET /api/finance/customer-pendings` — Active/Draft bookings with outstanding balance > 0, overdue flag

**Admin — Finance Pages**

| Page | Route | Description |
|---|---|---|
| Capital Ledger | `/admin/finance` | Stats cards (balance, income, expenses) + full transaction table with search. Record Expense modal |
| Transactions Register | `/admin/finance/transactions` | All transactions with type/category/date filters, net balance footer |
| General Ledger | `/admin/finance/ledger` | RegisterTable format, debit/credit columns |
| Expense Register | `/admin/finance/expenses` | DEBIT-only filtered ledger |
| Payouts | `/admin/finance/payouts` | Employee + owner payout history. Initialize Payout modal with balance verification |

**Admin — Finance Reports**

| Page | Route | Description |
|---|---|---|
| Balance Sheet | `/admin/finance/reports/balance-sheet` | Assets / Liabilities / Equity with accounting equation check |
| Income Statement | `/admin/finance/reports/income-statement` | Revenue, expenses, net income, profit margin — month/year filter |
| Trial Balance | `/admin/finance/reports/trial-balance` | Chart of accounts with debit/credit totals, balanced indicator |
| Transaction History | `/admin/finance/reports/transactions` | Full audit trail with search, type/category/month/year filters, CSV export |
| Customer Pendings | `/admin/finance/reports/customer-pendings` | Outstanding receivables — total due, paid, balance, overdue badge |

**Admin — Customer Financial Pages**

| Page | Route | Description |
|---|---|---|
| Invoice Register | `/admin/customer/invoices` | All bookings as invoices, click row to open DocumentView |
| Payment Register | `/admin/customer/payments` | CREDIT transactions from customer bookings |
| Sales Receipts | `/admin/customer/receipts` | All customer-linked transactions with receipt view |
| Refunds | `/admin/customer/refunds` | DEBIT transactions linked to customers |

**Admin — Owner Financial Pages**

| Page | Route | Description |
|---|---|---|
| Owner Payouts | `/admin/owners/payouts` | PAYOUT/OWNER_SETTLEMENT transactions |
| Settlement History | `/admin/owners/settlements` | Owner settlement records with vehicle, date, amount |

**Admin — Reports Pages**

| Page | Route | Description |
|---|---|---|
| Audit Telemetry | `/admin/reports` | Historical trip reports — select completed booking, view mock trip metrics (distance, speed, fuel) |
| Check Register | `/admin/reports/check-register` | Bank/cheque transactions from ledger |
| Deposit Details | `/admin/reports/deposits` | CREDIT-only transactions |

**Shared Components**
- `RegisterTable` — Reusable accounting table component with dark header, CSV export, functional date range filter (All Time/This Month/Last Month/Last 7 Days/Last 30 Days/This Year), balance footer that recalculates from filtered data
- `DocumentView` — Full-screen document viewer with left history panel, GL summary sidebar, audit trail
- `InvoiceModal` — Printable invoice with company header, line items, totals, digital signature block

**Bug Fixes in This Phase**
- Fixed `backend/src/index.js`: removed duplicate `const path`, duplicate `uploadRoutes` import, duplicate static file serving and route mounting
- Fixed `backend/src/db/schema.js`: removed duplicate `cnicFrontUrl`/`cnicBackUrl` field definitions in bookings table
- Fixed `admin/dashboard/page.tsx`: removed duplicate alerts block (was rendering twice — once in useEffect and once in JSX)
- Added `customerId` + `customerMode` toggle (existing customer dropdown with auto-fill vs manual walk-in entry) to admin booking create form

---

## Phase 7 — Customer Portal (Public-Facing)

### What Was Implemented

**Authentication Pages**
- `/login` — Split-screen login with brand panel and stats. Supports `?redirect=` query parameter for post-login redirect. Role-based redirect after login (CUSTOMER → /dashboard, DRIVER → /driver, OWNER → /owner, ADMIN/HR → /admin/dashboard)
- `/register` — Full registration form (name, email, phone, CNIC, password + confirm). Password strength indicator. Success screen with redirect to login

**Homepage** (`/`)
- Fixed top navbar with scroll-aware styling (transparent → white on scroll)
- Hero section with full-bleed background image and embedded BookingWidget
- Sticky floating BookingWidget (appears when scrolled past hero)
- BookingWidget: tabbed (Cars/Trucks/Subscription/Airport Transfer), pickup/return location inputs, date/time pickers
- Features strip: Best Price Guaranteed, Distinctive Fleet, Exceptional Service
- Rewards promo section (Rentra ONE loyalty program)
- Offers grid: 2 promotional vehicle offer cards with images
- App & Business promo sections
- Testimonial quote section
- "More Rentra" section: Support, Newsletter, Travel Guide
- Location registry: 12 Pakistani city/airport hub links
- Mobile menu with slide-in animation

**Fleet Page** (`/fleet`)
- `/fleet` — Full fleet browse page:
  - Vehicle count badge, search bar (model/plate/category)
  - Seating capacity filter buttons (All/2+/5+/7+)
  - Category carousel with smooth scroll, category images, active state
  - Vehicle grid (3-column): vehicle image, category badge, model, plate, specs grid (seats/transmission/insurance)
  - "Book This Vehicle" button — routes logged-in users to `/bookings/new?vehicleId=X`, shows login prompt modal for guests
  - ArrowRight button links to `/fleet/[id]` detail page
  - Login Required modal with Sign In + Create Account buttons
  - CTA section at bottom

- `/fleet/[id]` — Vehicle detail page (new in this phase):
  - Full-page vehicle detail with breadcrumb navigation
  - Large vehicle image display with Available badge
  - 6-spec grid: seating capacity, transmission, insurance status, category, color, plate number
  - Rental rates display (hourly/daily/weekly/monthly) with daily rate highlighted in orange
  - "What's Included" checklist (insurance, cancellation, mileage, assistance)
  - Book CTA button — login gate for guests (same modal as fleet page)
  - Back to Fleet button
  - Trust badges: Fully Insured, Top Rated, 24/7 Support

**Public Booking Form** (`/bookings/new`)
- Accessed from fleet page with `?vehicleId=X` pre-selected
- Sticky vehicle summary sidebar: image, specs grid, live price calculator
- Guest notice banner with register prompt
- Sign-in banner for faster booking
- Section 1 — Your Details: name (pre-filled if logged in), phone, CNIC, address
- Section 2 — Schedule: rental basis select (auto-fills rate from vehicle), start date, end date, duration display
- Section 3 — Pricing & Options: base rate (auto-filled), security deposit, fuel policy, driver option
- Additional notes field
- Success screen with "My Dashboard" or "Create Account" CTA

**Customer Dashboard** (`/dashboard`)
- Fixed navbar: logo, Browse Fleet link, notification bell, user pill, sign out
- Notification bell with unread count badge, 30-second polling, dropdown with mark read / mark all read
- Welcome header with first name, Book a Vehicle CTA
- Stats cards: Total Bookings, Active Now, Completed, Total Spent (PKR)
- Live Trip Banner: shown when `tripStartedAt` is set on an ACTIVE booking — shows "Driver On Way" (blue) or "En Route" (green) with progress dots
- Bookings table with tab filter (All/Draft/Active/Completed/Cancelled), per-row status with live trip stage badges for ACTIVE bookings
- Invoice button per row — opens invoice modal (printable)
- Account Details card (name, email, role)

**Driver Portal** (`/driver`)
- Dark theme (slate-900 background) for field-use readability
- Notification bell with unread count badge and dropdown
- Stats: Active Trips, Completed, Total Trips
- Tab filter: Active / All / Completed
- Trip cards showing vehicle, customer, schedule, fuel policy — click to open detail modal
- Trip Detail Modal with 3-step progress workflow:
  - Step 1: "Start Trip" — records `tripStartedAt`, notifies admins + customer
  - Step 2: "Customer Picked Up" — records `pickedUpAt`, notifies admins + customer  
  - Step 3: "Drop Off Complete" — completes booking, frees vehicle, creates revenue transaction, notifies all parties
- Current step highlighted with context message and timestamp

**Owner Portal** (`/owner`)
- Tabbed layout: My Vehicles | Bookings | Settlements
- My Vehicles: list of all BORROWED vehicles linked to owner, status badge, monthly payout rate
- Bookings: read-only table of all bookings for owner's vehicles
- Settlements: table of all settlement payments received, total settled amount footer

**LayoutWrapper Fix**
- Added `pathname.startsWith('/fleet/')` to `isPublicPage` check so `/fleet/[id]` renders in public layout (not admin sidebar)

---

## Phase 8 — Marketing & Supplementary Pages

### What Was Implemented

**Rewards Page** (`/rewards`)
- Hero section with loyalty program branding "Rentra ONE"
- 4 membership tiers displayed as interactive cards:
  - Express — mobile check-in, self-service pickup, priority support
  - Gold — 10% discount, free extra driver, express pick-up
  - Platinum — 15% discount, automatic upgrade, priority availability
  - Diamond — free second driver, guaranteed upgrade, Diamond Lounge access
- Benefits grid: Drive more save more, Priority treatment, Birthday nodes
- CTA section with Register and Member sign-in buttons
- Note: Tier logic is UI/marketing only — no backend tier assignment implemented yet

**App Page** (`/app`)
- Hero section: "One App. Total Control." with phone mockup and QR code
- Tab switcher: Rent / Share / Ride with dynamic image change
- App features list: Digital Key, Fleet Tracking, Secure Nodes
- App Store + Play Store download buttons (UI only, no real download links)
- Final CTA section

**Business Page** (`/business`)
- Hero section: "Elevate Your Corporate Mobility"
- Corporate fleet showcase: 3 vehicle cards (Corolla Grande, Honda Civic, Haval H6)
- Solutions grid: Priority Access, Centralized Ledger, Executive Support, Team Management
- Stats: 222,000+ global fleet assets, 10,000+ corporate nodes, 100% invoicing transparency
- Final CTA linking to `/business/register`

**Business Register Page** (`/business/register`)
- Placeholder registration page for corporate accounts

**Offers / Midweek Page** (`/offers/midweek`)
- Promotional offer page for midweek rental deals

**Admin — Settings Page** (`/admin/settings`)
- Profile tab: edit name, email, phone, CNIC — updates via `PUT /api/users/:id`
- Security tab: change password with current password verification, password strength bar (4-segment), match validation, show/hide toggles
- Left panel: user avatar card with initials, role badge, email, "Account Active" indicator
- Connected to live API — saves real profile changes

---

## Phase 9 — Notification System & Email Service

### What Was Implemented

**Backend — Notification System** (`src/controllers/notification.controller.js`)
- `GET /api/notifications` — Fetch user's notifications (last 30, ordered newest first, returns `{ notifications[], unreadCount }`)
- `PATCH /api/notifications/:id/read` — Mark a single notification as read (user-scoped, cannot read others' notifications)
- `PATCH /api/notifications/read-all` — Mark all notifications as read for the logged-in user
- Internal helper `createNotification({ userId, title, message, type, link, bookingId })` — called by booking and finance controllers to create in-app notifications without an HTTP request
- Internal helper `notifyAdmins({ title, message, type, link, bookingId })` — queries all ADMIN + HR users and creates a notification for each

**Notification Data Model** (in `notifications` table)
- `userId` — the recipient
- `title` — short heading (e.g. "Booking Activated!")
- `message` — detailed text
- `type` — INFO / SUCCESS / WARNING / ALERT
- `isRead` — boolean, default false
- `link` — optional URL to navigate when clicked
- `bookingId` — optional booking reference

**Notification Triggers — Complete Booking Lifecycle**

| Event | Triggered In | Notified Parties |
|---|---|---|
| New booking created | `booking.controller.js → createBooking` | Admin/HR (new booking alert) + Customer (submission received) |
| Booking activated (DRAFT→ACTIVE) | `booking.controller.js → activateBooking` | Customer ("Your booking is now ACTIVE!") |
| Booking completed (ACTIVE→COMPLETED) | `booking.controller.js → completeBooking` | Customer (thank you) + Admin/HR (revenue recorded) |
| Driver assigned to booking | `booking.controller.js → assignDriver` | Driver (new trip assigned, customer details) + Customer (driver name confirmed) |
| Payment recorded for booking | `booking.controller.js → recordPayment` | Customer (payment received confirmation with amount) |
| Driver starts trip (action=start) | `booking.controller.js → updateTripStatus` | Admin/HR (trip started alert) + Customer ("Driver is on the way") |
| Customer picked up (action=pickup) | `booking.controller.js → updateTripStatus` | Admin/HR (pickup confirmed) + Customer ("You are in the vehicle") |
| Trip ended by driver (action=end) | `booking.controller.js → updateTripStatus` | Admin/HR (trip completed + revenue amount) + Customer (trip completed thank you) |

**Admin TopBar Notifications** (`src/components/Dashboard/TopBar.tsx`)
- Bell icon in top navigation bar, turns orange when unread notifications exist
- Badge shows unread count (displays "9+" when more than 9)
- Dropdown panel (396px wide) opens on bell click:
  - Header with "Notifications" title, unread count, "Mark all read" button
  - Per-notification icon based on type: SUCCESS (green checkmark), INFO (blue info), WARNING (amber triangle), ALERT (red zap)
  - Unread notifications have orange left dot indicator and subtle orange background tint
  - Relative timestamp: "Just now" / "5m ago" / "2h ago" / "3d ago"
  - Click any notification → marks it read, closes dropdown
  - Max height 420px with scroll for long lists
  - Footer showing "Showing last N notifications"
- Polls every 30 seconds via `setInterval` for live updates
- Closes on outside click via `mousedown` event listener on `document`

**Customer Dashboard Notifications** (`/dashboard`)
- Same bell functionality adapted to white-theme navbar styling
- Bell turns orange when unread count > 0
- Unread badge (white border to separate from navbar)
- Dropdown: notification list with mark-read on click, "mark all read" button
- 30-second polling

**Driver Portal Notifications** (`/driver`)
- Bell in dark slate-900 navbar
- Unread badge in orange
- Dropdown panel styled for dark background (slate-800 bg, white/10 borders)
- Notifications listed with unread dot, title, message preview, timeAgo
- Mark individual notification as read on click; state updated locally without refetch

**Email Service** (`src/lib/email.service.js`)
- Nodemailer transporter configured via environment variables (`EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASS`)
- Fallback to Ethereal (mock) SMTP if env vars not configured — graceful degradation in development
- All sent emails are also saved to the `emails` database table for audit trail
- HTML template system with shared helpers:
  - `htmlWrapper(content)` — branded email shell with Rentra header (dark navbar, orange logo) and footer
  - `infoRow(label, value)` — table row for booking detail fields
  - `ctaButton(text, href)` — orange action button
  - `alertBadge(text, color)` — colored pill badge at top of email

**Email Templates Implemented:**

1. **HR Booking Alert** (`sendHRBookingAlert`)
   - Triggered: when any new booking is created
   - Recipient: `HR_EMAIL` env variable (default: `hr@rentra.com`)
   - Contains: booking ID, customer name + phone, vehicle model + plate, pickup address, start date, total amount
   - CTA button: "Open Admin Panel" → `/admin/bookings`

2. **Driver Assignment Alert** (`sendDriverAssignmentAlert`)
   - Triggered: when a driver is assigned to a booking via `PATCH /bookings/:id/assign-driver`
   - Recipient: the assigned driver's email address
   - Contains: booking ID, customer phone, vehicle model + plate, pickup location, trip start date
   - CTA button: "Open Driver Portal" → `/driver`
   - Guard: skips silently if driver has no email on file

3. **Customer Confirmation Email** (`sendCustomerConfirmation`)
   - Triggered: when a driver is assigned to a booking
   - Recipient: the booking customer's email address
   - Contains: driver name + phone, vehicle model + plate, pickup address, trip date, total amount
   - CTA button: "View My Booking" → `/dashboard`
   - Guard: skips silently if customer has no email on file

---


## Phase 10 — Admin Dashboard & Reporting Intelligence

### What Will Be Implemented

Phase 10 focuses on making the Admin Dashboard a true command center with real-time KPIs, charts, and actionable intelligence — beyond what Phase 5 already built.

**Admin Dashboard Enhancements** (`/admin/dashboard`)

*Already built (from earlier phases):*
- KPI cards: total fleet, active bookings, total revenue, customers
- Fleet utilization ring chart (animated SVG)
- Recent bookings list (last 6)
- Monthly revenue bar chart (last 6 months via Recharts BarChart)
- Booking status pie chart (Recharts PieChart with inner ring)
- Maintenance alerts panel (insurance/registration expiry within 30 days)
- Quick links grid: Finance, HR/Staff, Reports, Telematics

*To be implemented in Phase 10:*

**Enhanced Analytics**
- Top performing vehicles by revenue (bar chart showing PKR earned per plate)
- Revenue by rental basis breakdown (Daily vs Weekly vs Monthly pie chart)
- Customer acquisition trend (new customers per month, last 6 months)
- Booking conversion rate (DRAFT → ACTIVE → COMPLETED funnel)

**Operational Intelligence Panel**
- Vehicles currently overdue for return (ACTIVE bookings where `endDate` < today)
- Drivers with no active trips assigned (available driver pool)
- Pending payments summary: total outstanding receivables amount + count
- Low cashbook warning: alert when balance falls below configurable threshold

**Reports Page Improvements** (`/admin/reports`)
- Replace mock trip data with real `telematics` table data per booking
- Export full audit report as CSV
- Date range filter for trip history

**Admin Dashboard — Settings Enhancements** (`/admin/settings`)
- Company profile section: company name, address, logo upload
- Notification preferences: toggle email alerts on/off per event type
- Cashbook warning threshold: set minimum balance alert level

**Admin Users Page** (`/admin/users`)
- Add "Register Node" button to actually open a create user modal (currently button exists but has no action)
- Edit and delete users directly from the identity registry table

---

## Phase 11 — Code Quality, Bug Fixes & Production Readiness

### What Will Be Implemented

Phase 11 is the final polish phase — hardening the system for production, fixing known issues, and completing anything remaining from earlier phases.

**Known Bugs to Fix**

| Bug | Location | Fix |
|---|---|---|
| `admin/users/page.tsx` — "Register Node" button has no action | `/admin/users` | Wire up create user modal (same as HR page) |
| Balance sheet uses hardcoded PKR 15L per vehicle estimate | `finance.controller.js → getBalanceSheet` | Replace with actual vehicle purchase value field or configurable asset value |
| `BookingWidget` on homepage — dates and location are not connected to fleet search | `/` homepage | Connect widget to redirect to `/fleet` with query params |
| `business/register` page is an empty placeholder | `/business/register` | Build out corporate account registration form |
| Income statement counts ALL transactions — should only count admin-created ones (same filter as `getStats`) | `finance.controller.js → getIncomeStatement` | Apply same role filter as `getStats` |
| Trial balance similarly includes all transactions including customer payment records | `finance.controller.js → getTrialBalance` | Apply creator role filter |
| Settings page password change sends new password in `PUT /users/:id` but backend `updateUser` does not hash it | `user.controller.js → updateUser` | Add bcrypt hashing in updateUser when password field is present |

**Production Hardening**

- **Environment validation** — Startup check that all required env vars are present (DATABASE_URL, JWT_SECRET, EMAIL_*)
- **Rate limiting** — Add `express-rate-limit` to auth routes (login/register) to prevent brute force
- **Input sanitization** — Validate and sanitize all user inputs (phone format, CNIC format, amount fields)
- **Error handling middleware** — Global Express error handler to return consistent `{ error: string }` format
- **Database connection pool** — Configure Drizzle/pg pool size for production load
- **CORS hardening** — Replace `localhost` origins with production domain in `CORS_ORIGIN` env var

**Frontend Production Readiness**

- Replace all `http://localhost:3000` URLs in email templates with `FRONTEND_URL` environment variable
- Replace all `http://localhost:5000/api` in axios with `NEXT_PUBLIC_API_URL` environment variable
- Add `loading.tsx` files for route-level suspense boundaries
- Add `error.tsx` files for route-level error boundaries
- Add `not-found.tsx` for 404 handling
- Meta tags and SEO: proper `<title>`, `<meta description>`, Open Graph tags for public pages

**Test Coverage**
- Unit tests for finance calculation functions (balance, totals, income statement)
- Integration tests for booking lifecycle (create → activate → complete → transaction created)
- Auth middleware tests (valid token, expired token, wrong role)

**Database Schema Cleanup**
- Add `purchaseValue` field to vehicles table (for accurate balance sheet fleet valuation)
- Add `loyaltyTier` field to users table (Express/Gold/Platinum/Diamond for future rewards logic)
- Add index on `bookings.customerId`, `transactions.bookingId`, `notifications.userId` for query performance
- Run proper Drizzle migrations instead of one-off scratch scripts

**Admin — Missing Features Completion**

| Feature | Status | What's Needed |
|---|---|---|
| Admin Dashboard — overdue bookings alert | Planned | Query ACTIVE bookings where endDate < today |
| Admin Users page — create/edit/delete | Partially done | Add modal wired to existing user API |
| Rewards tier backend logic | UI only | Add `loyaltyTier` to user schema, update on completed booking count |
| Business account registration | Placeholder | Create business_accounts table, registration form, admin review flow |
| Offers/midweek page | Placeholder | Dynamic offers from admin-managed promotions table |
| Telematics — real GPS data ingestion | Mock only | WebSocket or polling endpoint for device/app to POST real coordinates |

---

## Summary — All Phases

| Phase | Title | Status |
|---|---|---|
| 1 | Project Foundation & Backend Setup | ✅ Complete |
| 2 | Vehicle & Fleet Management | ✅ Complete |
| 3 | Booking Lifecycle Management | ✅ Complete |
| 4 | HR, Staff & User Management | ✅ Complete |
| 5 | Maintenance & Telematics | ✅ Complete |
| 6 | Finance, Accounting & Reporting | ✅ Complete |
| 7 | Customer Portal (Public-Facing) | ✅ Complete |
| 8 | Marketing & Supplementary Pages | ✅ Complete |
| 9 | Notification System & Email Service | ✅ Complete |
| 10 | Admin Dashboard & Reporting Intelligence | 🔄 Planned |
| 11 | Code Quality, Bug Fixes & Production Readiness | 🔄 Planned |

**Total Files:**
- Backend: 8 controllers, 8 route files, 2 lib files (db, email), 1 schema, 1 middleware, 1 index
- Frontend: 40+ pages, 10+ components, 1 context, 1 lib

---

*Document generated: July 2026 | Rentra v6.0*
