-- ============================================================================
-- Motor World White-Label Workshop Platform
-- PostgreSQL 16 Schema (Multi-Tenant, RBAC, Microservices Ready)
-- Hierarchy: SUPER_ADMIN -> ADMIN (Tenant) -> BRANCH / STAFF / VENDOR / CUSTOMER
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. WHITE-LABEL TENANTS (Managed by SUPER_ADMIN)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(64) UNIQUE NOT NULL,
  name VARCHAR(120) NOT NULL,
  custom_domain VARCHAR(160) UNIQUE,
  status VARCHAR(24) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'SUSPENDED', 'TRIAL')),
  plan VARCHAR(32) NOT NULL DEFAULT 'PRO' CHECK (plan IN ('STARTER', 'PRO', 'ENTERPRISE')),
  -- White-label branding
  app_title VARCHAR(120) NOT NULL,
  logo_url TEXT,
  favicon_url TEXT,
  primary_color VARCHAR(16) NOT NULL DEFAULT '#13293d',
  secondary_color VARCHAR(16) NOT NULL DEFAULT '#e85d4a',
  accent_color VARCHAR(16) NOT NULL DEFAULT '#f4f1ea',
  currency_code VARCHAR(8) NOT NULL DEFAULT 'INR',
  currency_symbol VARCHAR(8) NOT NULL DEFAULT '₹',
  locale VARCHAR(16) NOT NULL DEFAULT 'en-IN',
  tax_rate_percent NUMERIC(5,2) NOT NULL DEFAULT 18.00,
  invoice_prefix VARCHAR(16) NOT NULL DEFAULT 'INV',
  job_prefix VARCHAR(16) NOT NULL DEFAULT 'MW',
  support_email VARCHAR(160),
  support_phone VARCHAR(32),
  feature_flags JSONB NOT NULL DEFAULT '{"vendor_portal": true, "customer_portal": true, "manual_offers": true, "manual_credits": true}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 2. BRANCHES (Managed by Tenant ADMIN)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS branches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  code VARCHAR(24) NOT NULL,
  name VARCHAR(120) NOT NULL,
  city VARCHAR(80),
  address TEXT,
  phone VARCHAR(32),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (tenant_id, code)
);

-- ----------------------------------------------------------------------------
-- 3. USERS & RBAC (SUPER_ADMIN, ADMIN, MANAGER, ADVISOR, TECHNICIAN, FINANCE, VENDOR, CUSTOMER)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE, -- NULL for platform SUPER_ADMIN
  branch_id UUID REFERENCES branches(id) ON DELETE SET NULL,
  role VARCHAR(24) NOT NULL CHECK (
    role IN ('SUPER_ADMIN', 'ADMIN', 'MANAGEMENT', 'MANAGER', 'ADVISOR', 'TECHNICIAN', 'FINANCE', 'VENDOR', 'CUSTOMER')
  ),
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL,
  phone VARCHAR(32),
  password_hash TEXT NOT NULL,
  employee_code VARCHAR(32),
  department VARCHAR(80),
  avatar_initials VARCHAR(4),
  permissions JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (email)
);

CREATE TABLE IF NOT EXISTS otp_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phone VARCHAR(32) NOT NULL,
  code VARCHAR(6) NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  consumed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 4. REFERENCE DROPDOWN OPTIONS (Backend-driven, per tenant or global)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS reference_options (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE, -- NULL = global default available to all tenants
  code VARCHAR(40) NOT NULL,
  label VARCHAR(100) NOT NULL,
  description TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (tenant_id, code)
);

-- ----------------------------------------------------------------------------
-- 5. CUSTOMERS & VEHICLES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  name VARCHAR(120) NOT NULL,
  phone VARCHAR(32) NOT NULL,
  email VARCHAR(160),
  address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (tenant_id, phone)
);

CREATE TABLE IF NOT EXISTS vehicles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  registration VARCHAR(32) NOT NULL,
  make_model VARCHAR(120) NOT NULL,
  year INT,
  fuel_type VARCHAR(24),
  vin VARCHAR(64),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (tenant_id, registration)
);

-- ----------------------------------------------------------------------------
-- 6. JOB CARDS (Includes Reference Dropdown + Manual Offer & Credit Entry)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS job_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES branches(id) ON DELETE SET NULL,
  job_no VARCHAR(40) NOT NULL,
  customer_id UUID NOT NULL REFERENCES customers(id),
  vehicle_id UUID NOT NULL REFERENCES vehicles(id),
  advisor_id UUID REFERENCES users(id) ON DELETE SET NULL,
  technician_id UUID REFERENCES users(id) ON DELETE SET NULL,
  -- NEW: Reference field from backend dropdown
  reference_option_id UUID REFERENCES reference_options(id) ON DELETE SET NULL,
  reference_note TEXT,
  service_type VARCHAR(100) NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'BOOKED' CHECK (
    status IN (
      'BOOKED', 'INSPECTION', 'ESTIMATE_PENDING', 'APPROVED',
      'IN_PROGRESS', 'QC', 'INVOICED', 'PAID', 'READY_FOR_HANDOVER', 'CLOSED'
    )
  ),
  opened_at DATE NOT NULL DEFAULT CURRENT_DATE,
  due_at DATE,
  odometer INT NOT NULL DEFAULT 0,
  complaint TEXT NOT NULL,
  inspection_notes TEXT DEFAULT '',
  parts JSONB NOT NULL DEFAULT '[]'::jsonb,
  -- Financials
  estimate_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  -- NEW: Manual Offer Entry
  offer_label VARCHAR(100),
  offer_amount NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (offer_amount >= 0),
  -- NEW: Manual Credit Entry
  credit_reference VARCHAR(100),
  credit_note TEXT,
  credit_amount NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (credit_amount >= 0),
  tax_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  invoice_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  paid_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (tenant_id, job_no)
);

CREATE TABLE IF NOT EXISTS job_timeline (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  job_card_id UUID NOT NULL REFERENCES job_cards(id) ON DELETE CASCADE,
  actor_id UUID REFERENCES users(id) ON DELETE SET NULL,
  title VARCHAR(120) NOT NULL,
  detail TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 7. VENDORS & PURCHASE ORDERS (SUPER_ADMIN -> ADMIN -> VENDOR)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS vendors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  name VARCHAR(160) NOT NULL,
  gst_number VARCHAR(32),
  contact_name VARCHAR(120),
  phone VARCHAR(32),
  email VARCHAR(160),
  category VARCHAR(80) DEFAULT 'OEM Parts',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS purchase_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES branches(id) ON DELETE SET NULL,
  vendor_id UUID NOT NULL REFERENCES vendors(id),
  job_card_id UUID REFERENCES job_cards(id) ON DELETE SET NULL,
  po_number VARCHAR(40) NOT NULL,
  bay VARCHAR(80),
  status VARCHAR(32) NOT NULL DEFAULT 'PENDING_ACCEPTANCE' CHECK (
    status IN ('PENDING_ACCEPTANCE', 'CONFIRMED', 'DISPATCHED', 'DELIVERED_TO_BAY', 'INVOICED', 'PAID')
  ),
  subtotal NUMERIC(12,2) NOT NULL DEFAULT 0,
  gst_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  total_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  expected_delivery TIMESTAMPTZ,
  invoice_number VARCHAR(64),
  delivery_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (tenant_id, po_number)
);

CREATE TABLE IF NOT EXISTS purchase_order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  purchase_order_id UUID NOT NULL REFERENCES purchase_orders(id) ON DELETE CASCADE,
  part_name VARCHAR(160) NOT NULL,
  oem_number VARCHAR(64),
  quantity INT NOT NULL DEFAULT 1 CHECK (quantity > 0),
  unit_price NUMERIC(12,2) NOT NULL DEFAULT 0,
  total_price NUMERIC(12,2) NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS purchase_order_timeline (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  purchase_order_id UUID NOT NULL REFERENCES purchase_orders(id) ON DELETE CASCADE,
  status VARCHAR(64) NOT NULL,
  note TEXT,
  actor_id UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 8. INVOICES & PAYMENTS (Tracks Offer + Credit Adjustments)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  job_card_id UUID NOT NULL REFERENCES job_cards(id) ON DELETE CASCADE,
  invoice_number VARCHAR(40) NOT NULL,
  subtotal NUMERIC(12,2) NOT NULL DEFAULT 0,
  offer_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  credit_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  tax_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  total_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  paid_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  status VARCHAR(24) NOT NULL DEFAULT 'UNPAID' CHECK (status IN ('UNPAID', 'PARTIAL', 'PAID')),
  issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (tenant_id, invoice_number)
);

CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  invoice_id UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  method VARCHAR(32) NOT NULL CHECK (method IN ('CASH', 'CARD', 'UPI', 'BANK_TRANSFER', 'CREDIT_NOTE')),
  reference_no VARCHAR(80),
  recorded_by UUID REFERENCES users(id) ON DELETE SET NULL,
  paid_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 9. AUDIT LOGS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  actor_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action VARCHAR(80) NOT NULL,
  entity_type VARCHAR(64) NOT NULL,
  entity_id VARCHAR(64),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
