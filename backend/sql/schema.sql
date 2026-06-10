-- ==========================================================
-- RENTRA: PostgreSQL Database Schema (Drizzle Optimized)
-- ==========================================================

-- Enable standard extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. ENUMS (Native PostgreSQL Types)
DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('ADMIN', 'HR', 'EMPLOYEE', 'CUSTOMER', 'OWNER');
    CREATE TYPE vehicle_status AS ENUM ('AVAILABLE', 'RENTED', 'MAINTENANCE', 'OUT_OF_SERVICE');
    CREATE TYPE ownership_type AS ENUM ('COMPANY', 'BORROWED');
    CREATE TYPE rental_basis AS ENUM ('HOURLY', 'DAILY', 'WEEKLY', 'MONTHLY', 'MILEAGE', 'AREA');
    CREATE TYPE booking_status AS ENUM ('DRAFT', 'ACTIVE', 'COMPLETED', 'CANCELLED');
    CREATE TYPE account_type AS ENUM ('CASH', 'BANK');
    CREATE TYPE transaction_type AS ENUM ('DEBIT', 'CREDIT');
    CREATE TYPE transaction_category AS ENUM (
        'RENT', 'SALARY', 'MAINTENANCE', 'FUEL', 'PAYOUT', 
        'OWNER_SETTLEMENT', 'PETTY_CASH', 'MISC'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 2. TABLES

-- Vehicle Categories
CREATE TABLE IF NOT EXISTS vehicle_categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) UNIQUE NOT NULL,
    image TEXT,
    description TEXT,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Users (Centralized Registry)
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    role user_role DEFAULT 'CUSTOMER',
    cnic VARCHAR(20) UNIQUE,
    phone VARCHAR(20),
    email VARCHAR(255) UNIQUE,
    password TEXT NOT NULL,
    base_salary NUMERIC(12, 2) DEFAULT 0,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Vehicles (Assets)
CREATE TABLE IF NOT EXISTS vehicles (
    id SERIAL PRIMARY KEY,
    plate_no VARCHAR(20) UNIQUE NOT NULL,
    model VARCHAR(255) NOT NULL,
    ownership_type ownership_type DEFAULT 'COMPANY',
    status vehicle_status DEFAULT 'AVAILABLE',
    monthly_payout NUMERIC(12, 2) DEFAULT 0,
    
    -- Technical Specs
    engine_no VARCHAR(50) UNIQUE,
    chassis_no VARCHAR(50) UNIQUE,
    color VARCHAR(50),
    insurance_expiry TIMESTAMP WITH TIME ZONE,
    registration_date TIMESTAMP WITH TIME ZONE,
    seating_capacity INT DEFAULT 4,
    
    -- Relations
    category_id INT REFERENCES vehicle_categories(id) ON DELETE SET NULL,
    owner_id INT REFERENCES users(id) ON DELETE SET NULL,
    creator_id INT REFERENCES users(id) ON DELETE SET NULL,
    
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Bookings (Contracts)
CREATE TABLE IF NOT EXISTS bookings (
    id SERIAL PRIMARY KEY,
    vehicle_id INT NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
    customer_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    creator_id INT REFERENCES users(id) ON DELETE SET NULL,
    
    start_date TIMESTAMP WITH TIME ZONE NOT NULL,
    end_date TIMESTAMP WITH TIME ZONE,
    start_mileage NUMERIC(10, 2),
    end_mileage NUMERIC(10, 2),
    
    rental_basis rental_basis DEFAULT 'DAILY',
    base_rate NUMERIC(12, 2) DEFAULT 0,
    security_deposit NUMERIC(12, 2) DEFAULT 0,
    total_rent NUMERIC(12, 2),
    status booking_status DEFAULT 'DRAFT',
    
    -- Snapshots & Additional Details
    client_phone VARCHAR(20),
    client_cnic VARCHAR(20),
    client_address TEXT,
    bank_details TEXT,
    fuel_option VARCHAR(50) DEFAULT 'SELF',
    driver_option VARCHAR(50) DEFAULT 'SELF',
    driver_rate NUMERIC(12, 2) DEFAULT 0,
    other_liabilities NUMERIC(12, 2) DEFAULT 0,
    owner_name VARCHAR(255),
    
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Telematics (IoT Stream)
CREATE TABLE IF NOT EXISTS telematics (
    id BIGSERIAL PRIMARY KEY, -- Use BigSerial for high-volume logs
    vehicle_id INT NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
    lat DOUBLE PRECISION NOT NULL,
    lng DOUBLE PRECISION NOT NULL,
    speed NUMERIC(5, 2) NOT NULL,
    fuel_level NUMERIC(5, 2),
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Transactions (Ledger Entries)
CREATE TABLE IF NOT EXISTS transactions (
    id SERIAL PRIMARY KEY,
    account_type account_type DEFAULT 'CASH',
    type transaction_type NOT NULL,
    category transaction_category DEFAULT 'MISC',
    amount NUMERIC(12, 2) NOT NULL,
    cheque_no VARCHAR(100),
    is_cleared BOOLEAN DEFAULT TRUE,
    cleared_at TIMESTAMP WITH TIME ZONE,
    description TEXT,
    
    booking_id INT REFERENCES bookings(id) ON DELETE SET NULL,
    creator_id INT REFERENCES users(id) ON DELETE SET NULL,
    
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Payroll (Employee & Owner Dispersals)
CREATE TABLE IF NOT EXISTS payrolls (
    id SERIAL PRIMARY KEY,
    employee_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    creator_id INT REFERENCES users(id) ON DELETE SET NULL,
    
    month INT NOT NULL,
    year INT NOT NULL,
    base_salary NUMERIC(12, 2) NOT NULL,
    bonus NUMERIC(12, 2) DEFAULT 0,
    total_paid NUMERIC(12, 2) NOT NULL,
    status VARCHAR(50) DEFAULT 'PAID',
    payout_type VARCHAR(50) DEFAULT 'EMPLOYEE',
    
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Owner Settlements (Specific Ledger)
CREATE TABLE IF NOT EXISTS owner_settlements (
    id SERIAL PRIMARY KEY,
    owner_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    vehicle_id INT NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
    creator_id INT REFERENCES users(id) ON DELETE SET NULL,
    
    amount NUMERIC(12, 2) NOT NULL,
    date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Maintenance (Technical Logs)
CREATE TABLE IF NOT EXISTS maintenance (
    id SERIAL PRIMARY KEY,
    vehicle_id INT NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
    creator_id INT REFERENCES users(id) ON DELETE SET NULL,
    
    type VARCHAR(255) NOT NULL,
    date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    cost NUMERIC(12, 2),
    notes TEXT,
    
    workshop_name VARCHAR(255),
    serviced_by VARCHAR(255),
    next_service_date TIMESTAMP WITH TIME ZONE,
    parts_replaced TEXT, -- Can store JSON as text or actual JSONB
    
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. INDICES (For Expansion Performance)

-- Search Indices
CREATE INDEX IF NOT EXISTS idx_vehicles_plate ON vehicles(plate_no);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_cnic ON users(cnic);

-- Relationship Performance Indices
CREATE INDEX IF NOT EXISTS idx_bookings_vehicle ON bookings(vehicle_id);
CREATE INDEX IF NOT EXISTS idx_bookings_customer ON bookings(customer_id);
CREATE INDEX IF NOT EXISTS idx_transactions_booking ON transactions(booking_id);
CREATE INDEX IF NOT EXISTS idx_telematics_vehicle_time ON telematics(vehicle_id, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_maintenance_vehicle ON maintenance(vehicle_id);

-- Extensibility Index (JSONB)
CREATE INDEX IF NOT EXISTS idx_bookings_metadata ON bookings USING GIN (metadata);

-- ==========================================================
-- Migration Complete
-- ==========================================================
