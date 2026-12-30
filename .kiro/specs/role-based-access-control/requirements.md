# Requirements Document

## Introduction

This feature adds comprehensive role-based access control (RBAC) to the Rentra fleet management platform. Currently, the `LayoutWrapper` component redirects unauthenticated users away from protected routes but does not enforce role-specific boundaries — a CUSTOMER or DRIVER could navigate to `/admin/*` routes if they know the URL. This feature closes those gaps by enforcing role guards on admin routes, restricting what navigation options are visible per role in the public-facing navbar, and making the Driver Portal fully responsive for mobile use.

The four areas of concern are:
1. **Admin route protection** — only ADMIN and HR roles may access `/admin/*` paths
2. **Driver Portal responsive design** — the `/driver` page must be usable on small screens
3. **Customer navigation restriction** — CUSTOMER users must never see or reach admin routes or admin UI elements
4. **Role-based public navbar** — the navbar on public pages must adapt its links and CTAs to the authenticated user's role

## Glossary

- **LayoutWrapper**: The root client component (`src/components/Layout/LayoutWrapper.tsx`) that determines which layout shell to render based on the current pathname and the authenticated user's role.
- **AuthContext**: The React context (`src/context/AuthContext.tsx`) that exposes `user` (with `id`, `name`, `email`, `role`), `login`, `logout`, and `loading`.
- **PublicNavbar**: The navigation bar rendered on public-facing pages (`/`, `/fleet`, `/fleet/[id]`, `/rewards`, `/app`, `/business`). Currently it always shows Login and Register buttons regardless of auth state.
- **AdminPanel**: All routes under the `/admin/*` path prefix, rendered with the `Sidebar` + `TopBar` admin layout.
- **Role**: A string enum value stored on the user object. Valid values: `ADMIN`, `HR`, `EMPLOYEE`, `DRIVER`, `OWNER`, `CUSTOMER`.
- **Portal redirect**: The canonical landing page for a given role after login — `CUSTOMER` → `/dashboard`, `DRIVER` → `/driver`, `OWNER` → `/owner`, `ADMIN`/`HR`/`EMPLOYEE` → `/admin/dashboard`.
- **Route Guard**: Client-side logic in `LayoutWrapper` that evaluates `user.role` and redirects unauthorized users before the page content is rendered.

## Requirements

### Requirement 1: Admin Panel Route Guard

**User Story:** As a platform administrator, I want all `/admin/*` routes to be accessible only to ADMIN and HR roles, so that customers, drivers, owners, and employees cannot access or view back-office data.

#### Acceptance Criteria

1. WHEN an authenticated user with role `CUSTOMER`, `DRIVER`, `OWNER`, or `EMPLOYEE` navigates to any `/admin/*` path, THE LayoutWrapper SHALL redirect the user to their role's portal redirect path before the admin page content is rendered.
2. WHEN an authenticated user with role `ADMIN` or `HR` navigates to any `/admin/*` path, THE LayoutWrapper SHALL render the admin layout with `Sidebar` and `TopBar` without redirection.
3. WHEN an unauthenticated user navigates to any `/admin/*` path, THE LayoutWrapper SHALL redirect the user to `/login`.
4. IF the `user` object is still loading, THEN THE LayoutWrapper SHALL display the existing "Establishing Node Connection..." loading screen and defer the role check until loading is `false`.
5. THE Route Guard SHALL evaluate the role check on every pathname change without requiring a full page reload.

---

### Requirement 2: Role-to-Portal Redirect Mapping

**User Story:** As a user who lands on a route outside my role's allowed scope, I want to be silently redirected to my appropriate portal, so that I am not shown an error page or an empty screen.

#### Acceptance Criteria

1. WHEN a `CUSTOMER` user is redirected from an unauthorized route, THE LayoutWrapper SHALL navigate to `/dashboard`.
2. WHEN a `DRIVER` user is redirected from an unauthorized route, THE LayoutWrapper SHALL navigate to `/driver`.
3. WHEN an `OWNER` user is redirected from an unauthorized route, THE LayoutWrapper SHALL navigate to `/owner`.
4. WHEN an `EMPLOYEE` user is redirected from an unauthorized route, THE LayoutWrapper SHALL navigate to `/admin/dashboard`.
5. THE redirect mapping SHALL be defined in a single, centralized location so that adding a new role requires changing only one place.

---

### Requirement 3: Customer Navigation Restriction

**User Story:** As a CUSTOMER user, I want to only see and access the public-facing sections of the Rentra website, so that I am never exposed to admin back-office UI or data.

#### Acceptance Criteria

1. WHILE a user with role `CUSTOMER` is authenticated, THE LayoutWrapper SHALL never render the admin `Sidebar` component for any route.
2. WHILE a user with role `CUSTOMER` is authenticated, THE LayoutWrapper SHALL never render the admin `TopBar` component for any route.
3. WHEN a `CUSTOMER` user navigates to any `/admin/*` path, THE LayoutWrapper SHALL redirect the user to `/dashboard` per Requirement 2.1.
4. THE `/dashboard` route SHALL remain accessible to `CUSTOMER` users without redirection.
5. THE public routes (`/`, `/fleet`, `/fleet/*`, `/rewards`, `/app`, `/business`) SHALL remain accessible to `CUSTOMER` users without redirection.

---

### Requirement 4: Role-Based Public Navbar — Unauthenticated State

**User Story:** As a visitor who is not logged in, I want to see Login and Register buttons in the public navbar, so that I can easily sign in or create an account.

#### Acceptance Criteria

1. WHEN no authenticated user is present (token absent or `user` is `null`), THE PublicNavbar SHALL display a "Login" link pointing to `/login`.
2. WHEN no authenticated user is present, THE PublicNavbar SHALL display a "Register" link pointing to `/register`.
3. WHEN no authenticated user is present, THE PublicNavbar SHALL not display any portal-specific links such as "My Dashboard", "Admin Panel", "Driver Portal", or "Owner Portal".

---

### Requirement 5: Role-Based Public Navbar — CUSTOMER State

**User Story:** As a logged-in CUSTOMER, I want to see a "My Dashboard" link in the public navbar, so that I can quickly navigate to my booking overview without ever seeing admin or staff links.

#### Acceptance Criteria

1. WHILE a user with role `CUSTOMER` is authenticated, THE PublicNavbar SHALL display a "My Dashboard" link pointing to `/dashboard`.
2. WHILE a user with role `CUSTOMER` is authenticated, THE PublicNavbar SHALL not display a "Login" link.
3. WHILE a user with role `CUSTOMER` is authenticated, THE PublicNavbar SHALL not display a "Register" link.
4. WHILE a user with role `CUSTOMER` is authenticated, THE PublicNavbar SHALL not display an "Admin Panel" link.

---

### Requirement 6: Role-Based Public Navbar — ADMIN and HR State

**User Story:** As a logged-in ADMIN or HR user browsing public pages, I want to see an "Admin Panel" link in the navbar, so that I can return to the back-office without going through the login flow again.

#### Acceptance Criteria

1. WHILE a user with role `ADMIN` or `HR` is authenticated, THE PublicNavbar SHALL display an "Admin Panel" link pointing to `/admin/dashboard`.
2. WHILE a user with role `ADMIN` or `HR` is authenticated, THE PublicNavbar SHALL not display a "Login" link.
3. WHILE a user with role `ADMIN` or `HR` is authenticated, THE PublicNavbar SHALL not display a "Register" link.

---

### Requirement 7: Role-Based Public Navbar — DRIVER State

**User Story:** As a logged-in DRIVER browsing public pages, I want to see a "Driver Portal" link in the navbar, so that I can return to my trip dashboard without re-authenticating.

#### Acceptance Criteria

1. WHILE a user with role `DRIVER` is authenticated, THE PublicNavbar SHALL display a "Driver Portal" link pointing to `/driver`.
2. WHILE a user with role `DRIVER` is authenticated, THE PublicNavbar SHALL not display a "Login" link.
3. WHILE a user with role `DRIVER` is authenticated, THE PublicNavbar SHALL not display a "Register" link.

---

### Requirement 8: Role-Based Public Navbar — OWNER State

**User Story:** As a logged-in OWNER browsing public pages, I want to see an "Owner Portal" link in the navbar, so that I can navigate to my vehicle and settlement overview directly.

#### Acceptance Criteria

1. WHILE a user with role `OWNER` is authenticated, THE PublicNavbar SHALL display an "Owner Portal" link pointing to `/owner`.
2. WHILE a user with role `OWNER` is authenticated, THE PublicNavbar SHALL not display a "Login" link.
3. WHILE a user with role `OWNER` is authenticated, THE PublicNavbar SHALL not display a "Register" link.

---

### Requirement 9: Role-Based Public Navbar — EMPLOYEE State

**User Story:** As a logged-in EMPLOYEE browsing public pages, I want to see an "Admin Panel" link in the navbar (since my portal is also under `/admin`), so that I can return to the back-office easily.

#### Acceptance Criteria

1. WHILE a user with role `EMPLOYEE` is authenticated, THE PublicNavbar SHALL display an "Admin Panel" link pointing to `/admin/dashboard`.
2. WHILE a user with role `EMPLOYEE` is authenticated, THE PublicNavbar SHALL not display a "Login" link.
3. WHILE a user with role `EMPLOYEE` is authenticated, THE PublicNavbar SHALL not display a "Register" link.

---

### Requirement 10: Navbar Auth State from AuthContext

**User Story:** As a developer, I want the PublicNavbar to derive auth state directly from `AuthContext`, so that the navbar updates reactively when the user logs in or out without a page reload.

#### Acceptance Criteria

1. THE PublicNavbar SHALL consume `user` and `loading` from `AuthContext` using the `useAuth` hook.
2. WHILE `loading` is `true`, THE PublicNavbar SHALL render the unauthenticated state (Login / Register) to avoid a flash of the wrong links during hydration.
3. WHEN the user logs out from any portal, THE PublicNavbar SHALL revert to showing Login and Register links on next render of a public page without requiring a manual page refresh.

---

### Requirement 11: Driver Portal Responsive Design

**User Story:** As a driver using a mobile phone in the field, I want the Driver Portal (`/driver`) to be fully usable on small screens, so that I can view my trips, take actions, and check notifications without horizontal scrolling or overlapping elements.

#### Acceptance Criteria

1. THE Driver Portal layout SHALL be responsive with a minimum supported viewport width of 320px.
2. WHEN the viewport width is less than 768px, THE Driver Portal SHALL render a single-column layout for all trip cards and stat sections.
3. WHEN the viewport width is less than 768px, THE Driver Portal header SHALL display the notification bell and sign-out controls in a compact row without text overflow.
4. WHEN a trip detail modal is open on a viewport narrower than 768px, THE modal SHALL occupy the full viewport width and scroll vertically to reveal all content.
5. WHEN the viewport width is less than 768px, THE Driver Portal trip cards SHALL display all key trip information (vehicle, customer name, schedule) without horizontal overflow or text truncation that hides critical data.
6. WHEN the viewport width is less than 768px, THE Driver Portal action buttons ("Start Trip", "Customer Picked Up", "Drop Off Complete") SHALL be full-width and maintain a minimum tap target height of 44px.
7. THE Driver Portal responsive styles SHALL not affect the desktop layout at viewport widths of 768px or greater.
