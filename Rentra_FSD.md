# Functional Specification Document (FSD) - Rentra

## 1. Project Overview
**Rentra** is a premium, enterprise-grade vehicle rental and fleet management platform. It is designed to bridge the gap between vehicle owners, rental agencies, and customers. The platform provides a comprehensive suite of tools for fleet tracking, automated financial operations, and role-based administrative control.

### 1.1 Project Objective
To provide a seamless, transparent, and highly efficient ecosystem for managing vehicle rentals, optimizing resource allocation (drivers/vehicles), and automating complex financial workflows like owner payouts and tax-compliant reporting.

---

## 2. Technology Stack
The platform utilizes a modern, scalable architecture to ensure high performance and reliability.

- **Frontend**: 
  - **Framework**: Next.js 14+ (App Router)
  - **Language**: TypeScript
  - **Styling**: Vanilla CSS / Tailwind CSS (Modern Light Theme)
  - **Icons**: Lucide React
  - **State Management**: React Context API
- **Backend**:
  - **Environment**: Node.js / Express
  - **Database**: PostgreSQL (Migrated from MongoDB for relational integrity)
  - **Authentication**: JSON Web Tokens (JWT) with Role-Based Access Control (RBAC)
- **Infrastructure**:
  - **Media**: Cloud-based storage for vehicle/user imagery
  - **Real-time**: Potential WebSocket integration for telematics (Roadmap)

---

## 3. Core Functional Modules

### 3.1 User Authentication & RBAC
A secure gateway managing five distinct user roles, each with tailored access levels:
- **Super Admin**: Full system control, financial oversight, and configuration.
- **HR Manager**: Staff management, driver fleet oversight, and operational logistics.
- **Vehicle Owner**: Dashboard for tracking owned assets, revenue, and payout history.
- **Customer**: Public interface for booking, viewing fleet, and managing personal rental history.
- **Driver**: Mobile-responsive view for assignments and duty tracking.

### 3.2 Fleet Management
- **Vehicle Registry**: Detailed profiles including make, model, year, category, and real-world imagery.
- **Maintenance Tracking**: Automated logs for service history, repair schedules, and expense tracking.
- **Telematics & Tracking**: Real-time or historical location tracking (Telematics) for asset security.
- **Public Fleet Gallery**: A "Meet the Fleet" carousel featuring high-fidelity visuals for guest users.

### 3.3 Driver Fleet Management (Specialized)
*Decoupled from general HR for operational efficiency.*
- **Credential Tracking**: Management of driver licenses, expiry dates, and certifications.
- **Duty Assignments**: Automated notification system for new pickup/drop-off duties.
- **Performance Logs**: Tracking driver efficiency and booking completions.

### 3.4 Finance & Payout Automation
The "Financial Engine" of Rentra, ensuring transparency and accuracy.
- **Digital Ledger**: A real-time transaction engine tracking every dollar of income and expense.
- **Automated Payouts**: Logic-based monthly payouts for vehicle owners and staff salaries.
- **Customer Billing**: Professional PDF invoice generation and automated sales receipts.
- **Payment Handling**: Support for payments, refunds, and settlement histories.

### 3.5 Business Intelligence & Reporting
Comprehensive reporting suite for stakeholders:
- **Balance Sheet & Trial Balance**: Real-time financial health snapshots.
- **Income Statements**: Periodic profit/loss analysis.
- **Check Register & Deposit Details**: Granular tracking of cash flows.
- **Customer Pending Reports**: Oversight of outstanding receivables.

---

## 4. UI/UX Design Strategy
Rentra follows a **Premium Modernist** design philosophy:
- **Aesthetic**: Clean light mode with a professional color palette (Rentra Orange as the primary accent).
- **Typography**: Modern sans-serif (Inter/Outfit) for maximum readability.
- **Interactivity**: Smooth micro-animations, glassmorphism elements, and responsive layouts for all device types.
- **Accessibility**: Semantic HTML and high-contrast elements for ease of use.

---

## 5. System Architecture
The system follows a **Monolithic-Core with Service-Oriented Logic**:
- **API First**: The backend acts as a robust API server, allowing potential future mobile app integration.
- **Relational Integrity**: PostgreSQL ensures that financial transactions are perfectly linked to users, bookings, and vehicles.
- **Middleware Security**: Every request is validated through an authentication layer and then filtered through a role-based authorization gate.

---

## 6. Future Roadmap
1. **Real-time Telematics**: Live GPS integration on the Tracking dashboard.
2. **Mobile Application**: Dedicated iOS/Android apps for Drivers and Customers.
3. **AI-Driven Analytics**: Predictive maintenance alerts and demand forecasting for fleet optimization.
4. **Multi-Currency Support**: For expansion into international markets.
5. **Advanced Tax Integration**: Automated VAT/GST calculations based on region.

---
**Version**: 1.0.0  
**Status**: Active Development  
**Prepared For**: Rentra Stakeholders
