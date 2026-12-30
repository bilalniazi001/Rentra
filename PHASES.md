# Rentra — Next Implementation Phases

**Project:** Rentra v2.0 — Car Rental & Ride-Hailing Platform  
**Based on Audit:** 21/67 features complete, 46 remaining  
**Last Updated:** July 2026

---

## Current Status Summary

| Portal | Complete | Missing |
|---|---|---|
| Customer Portal | 5/15 | 10 features |
| Driver Portal | 2/12 | 10 features |
| Admin Portal | 12/25 | 13 features |
| Special Features | 2/15 | 13 features |

---

## Phase 12 — Customer Self-Service Enhancements

**Goal:** Customer apni bookings khud manage kar sake — cancel, reschedule, profile complete kare

### 12.1 Customer Cancel Booking (from Dashboard)
**Backend:**
- `PATCH /api/bookings/:id/customer-cancel` — new route, only CUSTOMER role, only DRAFT bookings
- Cancellation policy: DRAFT cancel = free, ACTIVE cancel = show warning (admin approval needed)
- Auto-notification to admin/HR on cancellation request

**Frontend — Customer Dashboard:**
- Cancel button on DRAFT bookings in dashboard table
- Confirmation modal with cancellation policy shown
- Reason input field (optional)
- After cancel: booking moves to CANCELLED, vehicle freed if was RENTED

### 12.2 Customer Profile Page (`/profile`)
**New page:** `/profile` — full profile management for logged-in customer

**Sections:**
- Personal Info: name, email, phone, CNIC (edit + save)
- Change Password (current → new → confirm)
- Documents section: CNIC front/back upload, driving license upload
- Booking stats: total bookings, total spent, membership since date

**Backend:**
- `PUT /api/auth/profile` — customer updates own profile (no role elevation possible)
- `POST /api/uploads/documents` — already exists, use it

### 12.3 Fare Estimation Widget Enhancement
- On booking form: real-time total shows per-day breakdown + security deposit separately
- Duration selector → auto-selects appropriate rental basis (daily < 7 days, weekly 7-29, monthly 30+)
- Savings indicator when weekly/monthly rate is cheaper than daily

### 12.4 Booking Reschedule
**Backend:**
- `PATCH /api/bookings/:id/reschedule` — only on DRAFT bookings, customer can change startDate/endDate
- Recalculate totalRent automatically on date change

**Frontend:**
- Edit dates button on DRAFT bookings in customer dashboard
- Date picker modal with new total preview before confirming

---

## Phase 13 — Driver Portal Completion

**Goal:** Driver portal ko production-ready banao — availability, earnings, accept/reject

### 13.1 Driver Online/Offline Toggle
**Backend:**
- Add `isOnline` boolean field to `users` table (or separate `driver_status` table)
- `PATCH /api/drivers/status` — toggle online/offline, only DRIVER role
- When offline: skip this driver in assignment suggestions

**Frontend — Driver Portal:**
- Large toggle button at top: "Go Online / Go Offline" with animated indicator
- Status persists across sessions (stored in DB)
- Online drivers list visible to ADMIN when assigning

### 13.2 Driver Earnings Dashboard
**Backend:**
- `GET /api/drivers/earnings` — fetch payrolls for logged-in driver (monthly breakdown)
- `GET /api/drivers/earnings/summary` — total earned, pending payout, last payout date

**Frontend — Driver Portal new tab "Earnings":**
- Monthly earnings cards (last 6 months)
- Total earned (lifetime), this month, last month
- Pending payout amount
- Payout history table (date, amount, method, status)

### 13.3 Driver Payout Request
**Backend:**
- `POST /api/drivers/payout-request` — driver requests withdrawal of available balance
- Admin sees pending requests in `/admin/finance/payouts`
- Admin approves → creates transaction, updates payroll

**Frontend:**
- "Request Payout" button in earnings tab
- Shows available balance for withdrawal
- Request history with PENDING/APPROVED/REJECTED status

### 13.4 Accept/Reject Trip Assignment
**Backend:**
- `PATCH /api/bookings/:id/driver-response` — driver accepts or rejects an assigned booking
- If rejected: booking's `assignedDriverId` set to null, admin notified
- Timer: auto-cancel assignment after 5 minutes if no response (cron job or polling)

**Frontend:**
- When new trip assigned: notification + confirmation modal auto-appears
- Accept → trip appears in ACTIVE tab
- Reject → reason input, admin notified

### 13.5 Driver Vehicle Information View
- Driver can see the vehicle assigned to their active booking
- Insurance expiry, registration date, vehicle specs
- Alert if vehicle documents expiring within 30 days

---

## Phase 14 — Real-Time Customer Trip Tracking

**Goal:** Customer apni active ride ka live status dekhe — map pe

### 14.1 Customer Live Tracking Page
**New page:** `/tracking/[bookingId]`

**Frontend:**
- Leaflet map showing:
  - Customer's pickup location (marker)
  - Driver's simulated current location (moving marker)
  - Route line between driver and customer
- Auto-refresh every 5 seconds (polling telematics table)
- Status banner: "Driver on way" → "Picked up" → "En route to destination"
- Driver info card: name, phone (tap-to-call), vehicle plate
- ETA display (estimated based on distance)

**Backend:**
- `GET /api/bookings/:id/tracking` — returns booking + latest telematics ping for assigned vehicle + driver info
- Customer authorization enforced (only own booking)

### 14.2 Driver Location Updates
**Backend:**
- `POST /api/telematics/ping` — driver app posts location every 10 seconds (lat, lng, speed)
- Only DRIVER role, only for their active booking's vehicle
- Stored in `telematics` table (already exists)

**Frontend — Driver Portal:**
- Auto-ping location using browser `navigator.geolocation` when trip is ACTIVE
- 10-second interval while trip is running
- Stops pinging when trip is ended

### 14.3 Dashboard Live Tracking Link
- Customer dashboard: ACTIVE booking with `tripStartedAt` shows "Track Live" button
- Opens `/tracking/[bookingId]` in same tab

---

## Phase 15 — Rating & Review System

**Goal:** Trip complete hone ke baad customer driver ko rate kare, driver customer ko rate kare

### 15.1 Database Schema
**New table: `reviews`**
```
id, bookingId, reviewerId, revieweeId,
rating (1-5), comment, type (CUSTOMER_TO_DRIVER | DRIVER_TO_CUSTOMER),
createdAt
```

### 15.2 Backend
- `POST /api/reviews` — submit review (only after booking COMPLETED, one per booking per direction)
- `GET /api/reviews/driver/:id` — all reviews for a driver (public)
- `GET /api/reviews/customer/:id` — all reviews for a customer (admin/driver only)
- Add `avgRating` computed field to driver profile response

### 15.3 Customer Review Flow
**Frontend:**
- After booking status = COMPLETED: review prompt appears in dashboard
- Star rating (1-5) + optional comment
- "Submit Review" button
- Already reviewed: shows submitted rating with edit option (within 48h)

### 15.4 Driver Review Flow
**Frontend — Driver Portal:**
- After completing a trip: customer rating prompt
- 1-5 stars + optional notes

### 15.5 Admin — Driver Performance
- Driver listing shows average rating badge
- Flag drivers below 3.0 rating (warning badge)
- Filter drivers by rating in `/admin/drivers`

---

## Phase 16 — Payment Gateway Integration

**Goal:** Real payment processing — JazzCash, Easypaisa, Card

### 16.1 Payment Gateway Backend
**Supported methods (priority order):**
1. **JazzCash API** — most common in Pakistan
2. **Easypaisa API**
3. **Card payments** (Stripe or local gateway)

**Backend:**
- `POST /api/payments/initiate` — create payment intent, return redirect URL or checkout session
- `POST /api/payments/webhook` — payment gateway callback (confirm/fail)
- `GET /api/payments/:bookingId/status` — check payment status

**Security:**
- Webhook signature verification
- Idempotency keys to prevent double-charge
- All payment events logged in transactions table

### 16.2 Frontend Payment Flow
**Customer Booking Form — Payment Step:**
- After booking created (DRAFT): payment modal appears
- Choose payment method: JazzCash / Easypaisa / Card / Pay Later (COD)
- On successful payment: booking auto-activates OR admin confirms manually
- Payment reference number saved to booking

### 16.3 In-App Wallet
**New table: `wallets`**
```
id, userId, balance, currency (PKR), updatedAt
```
**New table: `wallet_transactions`**
```
id, walletId, type (CREDIT|DEBIT), amount, description, referenceId, createdAt
```

- Customer can top up wallet (via gateway)
- Use wallet balance to pay for bookings
- Refunds go to wallet automatically
- Admin can credit/debit wallets

---

## Phase 17 — Coupon & Discount System

**Goal:** Admin coupon codes banaye, customers use karein

### 17.1 Database Schema
**New table: `coupons`**
```
id, code (unique), type (PERCENTAGE|FIXED), value,
minBookingValue, maxDiscount, usageLimit, usedCount,
validFrom, validUntil, isActive, createdBy, createdAt
```

**New table: `coupon_usages`**
```
id, couponId, userId, bookingId, discountApplied, createdAt
```

### 17.2 Backend
- `POST /api/coupons` — create coupon (ADMIN only)
- `GET /api/coupons` — list all coupons (ADMIN/HR)
- `POST /api/coupons/validate` — customer validates a code, returns discount amount
- `DELETE /api/coupons/:id` — deactivate coupon

### 17.3 Frontend
**Admin — New page `/admin/coupons`:**
- Create coupon modal: code, type, value, validity dates, usage limit
- Coupon list with usage stats (X/Y used)
- Toggle active/inactive

**Customer Booking Form:**
- "Have a coupon?" field after pricing section
- Enter code → validate → show discount applied
- Final total updates live

---

## Phase 18 — Support & Complaint Ticket System

**Goal:** Customer complaint raise kare, admin resolve kare

### 18.1 Database Schema
**New table: `support_tickets`**
```
id, userId, bookingId (nullable), subject, description,
status (OPEN|IN_PROGRESS|RESOLVED|CLOSED), priority (LOW|MEDIUM|HIGH|URGENT),
assignedTo (admin userId), resolution, createdAt, updatedAt
```

**New table: `ticket_messages`**
```
id, ticketId, senderId, message, isInternal (admin notes), createdAt
```

### 18.2 Backend
- `POST /api/support` — create ticket (any authenticated user)
- `GET /api/support` — list tickets (CUSTOMER sees own, ADMIN sees all)
- `GET /api/support/:id` — ticket detail + messages
- `POST /api/support/:id/messages` — reply to ticket
- `PATCH /api/support/:id/status` — update status (ADMIN only)

### 18.3 Frontend
**Customer Dashboard — new "Support" tab:**
- "New Ticket" button → form: subject, category, description, attach booking
- Ticket list: subject, status badge, last update
- Ticket detail: message thread, reply box

**Admin — new page `/admin/support`:**
- All tickets with status filters (Open/In Progress/Resolved)
- Priority badges (Urgent = red)
- Assign to self, reply, change status
- Internal notes (not visible to customer)

---

## Phase 19 — Referral & Loyalty Points System

**Goal:** Users refer friends, earn points, redeem discounts

### 19.1 Referral System
**Backend:**
- Add `referralCode` (unique) and `referredBy` (userId) to `users` table
- Auto-generate referral code on registration
- `POST /api/referral/apply` — apply referral code during registration
- On referee's first completed booking: both get reward (wallet credit or loyalty points)

**Frontend:**
- Customer profile: "My Referral Code" with copy button + share button
- Registration form: "Referred by?" optional code field

### 19.2 Loyalty Points
**Add to `users` table:** `loyaltyPoints`, `loyaltyTier` (EXPRESS|GOLD|PLATINUM|DIAMOND)

**Points Rules:**
- 1 PKR spent = 1 point earned
- Tier thresholds: Express (0), Gold (1000), Platinum (5000), Diamond (15000)
- Points redeemable: 100 points = PKR 10 discount

**Backend:**
- `GET /api/loyalty/balance` — points + tier + next tier progress
- Points auto-credited on booking completion (trigger in completeBooking)
- `POST /api/loyalty/redeem` — redeem points on booking

**Frontend:**
- Customer dashboard: Loyalty card with tier, points, progress bar to next tier
- Booking form: "Use X points" option (shows PKR discount)
- Rewards page: tier benefits now show actual user's current tier

---

## Phase 20 — Advanced Admin Features

**Goal:** Admin panel ko production-level control center banao

### 20.1 Customer Account Management
**Frontend — `/admin/users` improvements:**
- Suspend customer (account blocked, cannot login): `PATCH /api/users/:id/suspend`
- Unsuspend account
- Account status badge: Active / Suspended / Banned
- View customer booking history from user detail

**Backend:**
- Add `status` (ACTIVE|SUSPENDED|BANNED) to users table
- Auth middleware: check user status on login, reject suspended/banned
- Email notification on suspension

### 20.2 Dynamic Pricing Configuration
**New table: `pricing_rules`**
```
id, name, type (PEAK_HOURS|WEEKEND|SURGE|SEASONAL),
multiplier, startTime, endTime, daysOfWeek, validFrom, validUntil,
isActive, createdAt
```

**Admin — `/admin/pricing`:**
- Set base fare per category (Economy/SUV/Luxury)
- Per KM rate, waiting charge rate
- Peak hour surcharge (e.g., 8am-10am = 1.3x)
- Weekend rate multiplier
- Toggle rules on/off

### 20.3 Sub-Admin Roles (RBAC)
**Expand roles:**
- `SUPER_ADMIN` — everything
- `FINANCE_ADMIN` — only finance pages
- `SUPPORT_ADMIN` — only support tickets + bookings (read)
- `HR_ADMIN` — only HR/users/drivers

**Backend:**
- Update `authorizeRole()` calls to use granular roles
- Permission matrix defined per route

### 20.4 Audit Log System
**New table: `audit_logs`**
```
id, userId, action, entityType, entityId, oldValue (JSON), newValue (JSON),
ipAddress, userAgent, createdAt
```

- Auto-log on: booking create/modify, user create/delete, payment process, coupon create
- `GET /api/admin/audit-logs` — SUPER_ADMIN only
- Admin page `/admin/audit-logs` with filters

### 20.5 Booking Dispute Resolution
**Add to support_tickets:**
- Link ticket to booking
- Dispute type: OVERCHARGE | VEHICLE_DAMAGE | DRIVER_BEHAVIOUR | CANCELLATION
- Admin can issue refund from dispute (auto-creates wallet credit)
- Dispute status tracked separately

---

## Phase 21 — KYC & Document Verification

**Goal:** Customer aur driver ki identity verify ho before use

### 21.1 Customer KYC
**Frontend — customer profile:**
- KYC section: upload CNIC front/back, selfie
- KYC status badge: Unverified / Pending / Verified / Rejected

**Backend:**
- `POST /api/kyc/submit` — customer submits documents
- `PATCH /api/kyc/:userId/review` — admin approves/rejects (ADMIN only)
- KYC required flag: certain features locked until verified (e.g., long-term rentals)

**Admin:**
- KYC queue in `/admin/users` → filter unverified
- Document viewer (CNIC images)
- Approve / Reject with reason

### 21.2 Driver Document Verification
**Expand driver creation:**
- Upload: driving license (front/back), CNIC, vehicle registration, insurance certificate
- Document expiry dates stored
- Auto-expire: 30 days before expiry, send reminder email + dashboard alert
- Admin reviews and approves driver before they can go online

---

## Phase 22 — Geofencing & Service Areas

**Goal:** Define karo kahan tak service available hai

### 22.1 Service Zones
**New table: `service_zones`**
```
id, name, polygon (JSON array of lat/lng points),
isActive, createdAt
```

**Backend:**
- `POST /api/zones` — create service zone (ADMIN)
- `GET /api/zones/check?lat=X&lng=Y` — check if a point is within any active zone
- Booking validation: reject if pickup location is outside all zones

**Admin — new page `/admin/zones`:**
- Interactive Leaflet map: draw polygons to define service areas
- Zone list: name, status, toggle active/inactive

**Frontend:**
- Booking form location picker: warn if outside service area
- Fleet page: show "Available in your area" based on zones

### 22.2 Location-Based Vehicle Availability
- Vehicles can be assigned to zones
- Fleet page filters vehicles available in searched location

---

## Phase 23 — Notifications & Communication Enhancement

**Goal:** Multi-channel notifications — SMS, Push, Email

### 23.1 SMS Notifications
**Integration:** Twilio or local Pakistan SMS gateway (e.g., Netsol, Jazz SMS API)

**Triggers (same as email but via SMS):**
- Booking confirmed → SMS to customer
- Driver assigned → SMS to customer + driver
- Trip started → SMS to customer
- Trip completed → SMS to customer

**Backend:**
- `src/lib/sms.service.js` — similar to email.service.js
- SMS templates: short text format
- Fallback: if SMS fails, email is already sent

### 23.2 Push Notifications (Web Push)
- Browser push notifications for customer + driver
- Service Worker implementation in Next.js
- Firebase Cloud Messaging (FCM) integration
- Permission request on login

### 23.3 Admin Broadcast Notifications
**Admin — `/admin/notifications`:**
- Send push/email notification to all customers / all drivers / specific user
- Promotional message composer (title + body + CTA link)
- Schedule notification for later

---

## Phase 24 — Corporate Accounts (B2B Module)

**Goal:** Companies apni fleet manage karein, bulk bookings

### 24.1 Database
**New table: `companies`**
```
id, name, taxId, address, adminUserId, creditLimit,
billingCycle (MONTHLY|WEEKLY), status (PENDING|ACTIVE|SUSPENDED), createdAt
```

**New table: `company_members`**
```
id, companyId, userId, role (COMPANY_ADMIN|EMPLOYEE), createdAt
```

### 24.2 Features
- Company registration (business/register already exists, connect to DB)
- Company admin can book vehicles for employees
- Consolidated monthly invoice for all company bookings
- Credit limit: company can book on credit, pay at end of month
- Company dashboard: all employee bookings, total spending

### 24.3 Admin
- Company verification and approval workflow
- Set credit limit per company
- Generate company invoice (PDF)

---

## Phase 25 — Production Hardening & Performance

**Goal:** System production ke liye ready ho

### 25.1 Security
- Two-Factor Authentication (2FA): TOTP via Google Authenticator for admin accounts
- Password reset flow: forgot password → email OTP → reset
- Session management: JWT refresh tokens, revoke on logout from all devices
- CSRF protection

### 25.2 Performance
- Database indexes: `bookings.customerId`, `transactions.bookingId`, `notifications.userId`
- Redis caching: vehicle list, finance stats (cache 5 minutes)
- Image optimization: convert uploads to WebP, compress
- API response pagination: bookings list, transactions, notifications

### 25.3 Testing
- Unit tests for finance calculations (balance, income statement)
- Integration tests: booking lifecycle (create → activate → complete)
- Auth middleware tests
- Load testing: simulate 100 concurrent users

### 25.4 DevOps
- `Dockerfile` for backend + frontend
- `docker-compose.yml` for local dev (backend + frontend + PostgreSQL + Redis)
- CI/CD pipeline (GitHub Actions): test → build → deploy
- Environment variables documentation (`env.example` files)
- Health check endpoint: `GET /api/health`

---

## Phase Summary Table

| Phase | Name | Priority | Estimated Effort |
|---|---|---|---|
| 12 | Customer Self-Service | 🔴 Critical | Medium |
| 13 | Driver Portal Completion | 🔴 Critical | Medium |
| 14 | Real-Time Trip Tracking | 🔴 Critical | High |
| 15 | Rating & Review System | 🟡 Important | Medium |
| 16 | Payment Gateway | 🔴 Critical | High |
| 17 | Coupon & Discount System | 🟡 Important | Medium |
| 18 | Support Ticket System | 🟡 Important | Medium |
| 19 | Referral & Loyalty Points | 🟡 Important | Medium |
| 20 | Advanced Admin Features | 🟡 Important | High |
| 21 | KYC & Document Verification | 🟡 Important | Medium |
| 22 | Geofencing & Service Areas | 🟢 Nice to Have | High |
| 23 | Multi-Channel Notifications | 🟢 Nice to Have | Medium |
| 24 | Corporate Accounts (B2B) | 🟢 Nice to Have | High |
| 25 | Production Hardening | 🔴 Critical | High |

---

## Recommended Implementation Order

**Immediate Priority (Start Now):**
1. Phase 12 — Customer Cancel + Profile
2. Phase 13 — Driver Earnings + Availability Toggle
3. Phase 15 — Rating System (quick win, high value)
4. Phase 18 — Support Tickets (customer trust)

**After Above:**
5. Phase 14 — Live Tracking (major UX improvement)
6. Phase 16 — Payment Gateway (monetization)
7. Phase 17 — Coupons (marketing tool)

**Later:**
8. Phase 20 — Advanced Admin
9. Phase 21 — KYC
10. Phase 19 — Referral/Loyalty

**Future:**
11. Phase 22 — Geofencing
12. Phase 23 — SMS/Push
13. Phase 24 — B2B Corporate
14. Phase 25 — Production (parallel with all phases)

---

*Document: Rentra PHASES.md | Created July 2026 | Phases 12–25*
