-- ============================================================================
-- Seed Data for Motor World White-Label Workshop Platform
-- Default password for all seeded users: Password@123
-- Bcrypt hash ($2a$10$): $2a$10$CwTycUXWue0Thq9StjUM0uJ8L5qU5mZ5kL0P5gH9Q1r0q8v5Q5w5y
-- (Services also support re-hashing on bootstrap via backend/shared/seed-passwords.js)
-- ============================================================================

-- 1. White-label Tenants
INSERT INTO tenants (
  id, slug, name, custom_domain, status, plan,
  app_title, logo_url, primary_color, secondary_color, accent_color,
  currency_code, currency_symbol, locale, tax_rate_percent, invoice_prefix, job_prefix,
  support_email, support_phone
) VALUES
(
  '11111111-1111-1111-1111-111111111111',
  'motor-world',
  'Motor World Workshop',
  'motorworld.local',
  'ACTIVE',
  'ENTERPRISE',
  'Motor World',
  'https://placehold.co/240x64/13293d/ffffff?text=Motor+World',
  '#13293d',
  '#e85d4a',
  '#f4f1ea',
  'INR',
  '₹',
  'en-IN',
  18.00,
  'MW-INV',
  'MW',
  'support@motorworld.in',
  '+91 98400 00001'
),
(
  '22222222-2222-2222-2222-222222222222',
  'apex-motors',
  'Apex Motors Auto Care',
  'apexmotors.local',
  'ACTIVE',
  'PRO',
  'Apex Motors',
  'https://placehold.co/240x64/0f172a/38bdf8?text=Apex+Motors',
  '#0f172a',
  '#0284c7',
  '#f1f5f9',
  'USD',
  '$',
  'en-US',
  8.50,
  'APX-INV',
  'APX',
  'care@apexmotors.io',
  '+1 555 010 9900'
)
ON CONFLICT (slug) DO NOTHING;

-- 2. Branches
INSERT INTO branches (id, tenant_id, code, name, city, phone) VALUES
('bbbbbbbb-0001-0001-0001-000000000001', '11111111-1111-1111-1111-111111111111', 'MAA-01', 'Chennai · Main Central Branch', 'Chennai', '+91 44 2815 0001'),
('bbbbbbbb-0001-0001-0001-000000000002', '11111111-1111-1111-1111-111111111111', 'CJB-02', 'Coimbatore · Express Center', 'Coimbatore', '+91 422 254 0002'),
('bbbbbbbb-0001-0001-0001-000000000003', '11111111-1111-1111-1111-111111111111', 'BLR-03', 'Bengaluru · Tech Hub Workshop', 'Bengaluru', '+91 80 4123 0003'),
('bbbbbbbb-0002-0002-0002-000000000001', '22222222-2222-2222-2222-222222222222', 'APX-01', 'Apex Downtown Bay', 'Austin', '+1 555 010 9911')
ON CONFLICT (tenant_id, code) DO NOTHING;

-- 3. Users (SUPER_ADMIN -> ADMIN -> STAFF / VENDOR / CUSTOMER)
INSERT INTO users (
  id, tenant_id, branch_id, role, name, email, phone, password_hash,
  employee_code, department, avatar_initials, permissions
) VALUES
-- Platform Super Admin (manages all white-label tenants)
(
  'aaaaaaaa-0000-0000-0000-000000000001', NULL, NULL, 'SUPER_ADMIN',
  'Platform Super Admin', 'superadmin@platform.io', '+91 90000 00001',
  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
  'SUP-001', 'Platform Governance', 'SA',
  '["platform.all", "tenants.manage", "billing.plans", "reference.global"]'::jsonb
),
-- Motor World Tenant Admin
(
  'aaaaaaaa-0001-0001-0001-000000000001', '11111111-1111-1111-1111-111111111111', 'bbbbbbbb-0001-0001-0001-000000000001', 'ADMIN',
  'Rajesh Sharma', 'admin@motorworld.in', '+91 98840 99001',
  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
  'EMP-ADM-01', 'Executive Management', 'RS',
  '["system.all", "users.manage", "branches.manage", "vendors.manage", "reference.manage", "branding.manage"]'::jsonb
),
-- Service Advisor
(
  'aaaaaaaa-0001-0001-0001-000000000002', '11111111-1111-1111-1111-111111111111', 'bbbbbbbb-0001-0001-0001-000000000001', 'ADVISOR',
  'Priya Sundaram', 'priya.s@motorworld.in', '+91 98401 22334',
  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
  'EMP-ADV-12', 'Customer Service & Intake', 'PS',
  '["jobs.create", "jobs.inspect", "estimates.create", "customers.manage", "handover.record"]'::jsonb
),
-- Technician
(
  'aaaaaaaa-0001-0001-0001-000000000003', '11111111-1111-1111-1111-111111111111', 'bbbbbbbb-0001-0001-0001-000000000001', 'TECHNICIAN',
  'Karthik Ramaswamy', 'karthik.r@motorworld.in', '+91 98765 11223',
  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
  'EMP-TCH-28', 'Mechanical & Electrical Bay', 'KR',
  '["tasks.update", "parts.request", "notes.add"]'::jsonb
),
-- Vendor User
(
  'aaaaaaaa-0001-0001-0001-000000000004', '11111111-1111-1111-1111-111111111111', 'bbbbbbbb-0001-0001-0001-000000000001', 'VENDOR',
  'Rajesh Kannan', 'vendor@chennaiauto.in', '+91 98410 55667',
  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
  'VND-CAP-09', 'Chennai Auto Spares & Logistics', 'RK',
  '["orders.view", "parts.supply", "delivery.update", "invoices.submit"]'::jsonb
),
-- Customer User
(
  'aaaaaaaa-0001-0001-0001-000000000005', '11111111-1111-1111-1111-111111111111', 'bbbbbbbb-0001-0001-0001-000000000001', 'CUSTOMER',
  'Arun Kumar', 'arun.kumar@gmail.com', '+91 98765 43210',
  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
  'CUST-1001', 'Customer Portal', 'AK',
  '["portal.view", "estimates.approve", "invoices.view"]'::jsonb
),
-- Apex Motors Tenant Admin (second white-label tenant)
(
  'aaaaaaaa-0002-0002-0002-000000000001', '22222222-2222-2222-2222-222222222222', 'bbbbbbbb-0002-0002-0002-000000000001', 'ADMIN',
  'Maya Patel', 'admin@apexmotors.io', '+1 555 010 9901',
  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
  'APX-ADM-01', 'Operations', 'MP',
  '["system.all", "users.manage", "branches.manage", "vendors.manage", "reference.manage", "branding.manage"]'::jsonb
)
ON CONFLICT (email) DO NOTHING;

-- 4. Reference Dropdown Options (Global + Tenant-specific)
INSERT INTO reference_options (id, tenant_id, code, label, description, sort_order) VALUES
('cccccccc-0000-0000-0000-000000000001', NULL, 'WALK_IN', 'Walk-In Customer', 'Direct arrival at workshop bay', 1),
('cccccccc-0000-0000-0000-000000000002', NULL, 'INSURANCE', 'Insurance Claim', 'Referred via motor insurance partner', 2),
('cccccccc-0000-0000-0000-000000000003', NULL, 'REFERRAL', 'Customer Referral', 'Referred by an existing customer', 3),
('cccccccc-0000-0000-0000-000000000004', NULL, 'FLEET', 'Fleet / Corporate', 'Corporate or commercial fleet account', 4),
('cccccccc-0000-0000-0000-000000000005', NULL, 'PHONE', 'Phone Booking', 'Inbound call center or advisor booking', 5),
('cccccccc-0000-0000-0000-000000000006', NULL, 'WEBSITE', 'Website / Mobile App', 'Online self-service booking', 6),
('cccccccc-0000-0000-0000-000000000007', NULL, 'SOCIAL_MEDIA', 'Social Media / Campaign', 'Instagram, Google Ads, or seasonal offer', 7)
ON CONFLICT (tenant_id, code) DO NOTHING;

-- 5. Customers & Vehicles
INSERT INTO customers (id, tenant_id, user_id, name, phone, email) VALUES
('dddddddd-0001-0001-0001-000000000001', '11111111-1111-1111-1111-111111111111', 'aaaaaaaa-0001-0001-0001-000000000005', 'Arun Kumar', '+91 98765 43210', 'arun.kumar@gmail.com'),
('dddddddd-0001-0001-0001-000000000002', '11111111-1111-1111-1111-111111111111', NULL, 'Meena Raj', '+91 98400 11223', 'meena.raj@example.com'),
('dddddddd-0001-0001-0001-000000000003', '11111111-1111-1111-1111-111111111111', NULL, 'Naveen Kumar', '+91 90030 44556', 'naveen.k@example.com')
ON CONFLICT (tenant_id, phone) DO NOTHING;

INSERT INTO vehicles (id, tenant_id, customer_id, registration, make_model, year, fuel_type) VALUES
('eeeeeeee-0001-0001-0001-000000000001', '11111111-1111-1111-1111-111111111111', 'dddddddd-0001-0001-0001-000000000001', 'TN 09 AB 1234', 'Hyundai Creta', 2023, 'Petrol'),
('eeeeeeee-0001-0001-0001-000000000002', '11111111-1111-1111-1111-111111111111', 'dddddddd-0001-0001-0001-000000000002', 'TN 10 CD 5678', 'Maruti Baleno', 2022, 'Petrol'),
('eeeeeeee-0001-0001-0001-000000000003', '11111111-1111-1111-1111-111111111111', 'dddddddd-0001-0001-0001-000000000003', 'TN 07 EF 9012', 'Honda City', 2021, 'Petrol')
ON CONFLICT (tenant_id, registration) DO NOTHING;

-- 6. Sample Job Cards (with Reference Dropdown + Manual Offer & Credit)
INSERT INTO job_cards (
  id, tenant_id, branch_id, job_no, customer_id, vehicle_id, advisor_id, technician_id,
  reference_option_id, reference_note, service_type, status, opened_at, due_at, odometer,
  complaint, inspection_notes, parts, estimate_amount,
  offer_label, offer_amount, credit_reference, credit_note, credit_amount,
  tax_amount, invoice_amount, paid_amount
) VALUES
(
  'ffffffff-0001-0001-0001-000000000001',
  '11111111-1111-1111-1111-111111111111',
  'bbbbbbbb-0001-0001-0001-000000000001',
  'MW-2026-1001',
  'dddddddd-0001-0001-0001-000000000001',
  'eeeeeeee-0001-0001-0001-000000000001',
  'aaaaaaaa-0001-0001-0001-000000000002',
  'aaaaaaaa-0001-0001-0001-000000000003',
  'cccccccc-0000-0000-0000-000000000002',
  'HDFC Ergo Claim #CLM-8821',
  'Accident repair',
  'IN_PROGRESS',
  '2026-10-20', '2026-10-24', 48200,
  'Front bumper damage and right headlamp alignment.',
  'Bumper replacement recommended. Headlamp bracket needs inspection.',
  '["Front bumper", "Headlamp bracket", "Clips and fasteners"]'::jsonb,
  28500.00,
  'Festival Service Discount', 1500.00,
  'CR-INS-1001', 'Goodwill alignment credit', 500.00,
  0, 0, 0
),
(
  'ffffffff-0001-0001-0001-000000000002',
  '11111111-1111-1111-1111-111111111111',
  'bbbbbbbb-0001-0001-0001-000000000001',
  'MW-2026-1002',
  'dddddddd-0001-0001-0001-000000000002',
  'eeeeeeee-0001-0001-0001-000000000002',
  'aaaaaaaa-0001-0001-0001-000000000002',
  'aaaaaaaa-0001-0001-0001-000000000003',
  'cccccccc-0000-0000-0000-000000000003',
  'Referred by Arun Kumar',
  'Periodic service',
  'ESTIMATE_PENDING',
  '2026-10-22', '2026-10-23', 32700,
  'Routine service and brake noise check.',
  'Oil service due. Front brake pads at 20% life.',
  '["Engine oil", "Oil filter", "Front brake pads"]'::jsonb,
  12400.00,
  'Referral Offer', 500.00,
  NULL, NULL, 0.00,
  0, 0, 0
)
ON CONFLICT (tenant_id, job_no) DO NOTHING;

-- 7. Vendors & Purchase Orders
INSERT INTO vendors (id, tenant_id, user_id, name, gst_number, contact_name, phone, email, category) VALUES
('99999999-0001-0001-0001-000000000001', '11111111-1111-1111-1111-111111111111', 'aaaaaaaa-0001-0001-0001-000000000004', 'Chennai Auto Spares & Logistics', '33AAACH1234F1Z8', 'Rajesh Kannan', '+91 98410 55667', 'vendor@chennaiauto.in', 'OEM Parts'),
('99999999-0001-0001-0001-000000000002', '11111111-1111-1111-1111-111111111111', NULL, 'Bosch Genuine Parts India', '33AABCB5544J1Z2', 'Senthil V', '+91 98400 77665', 'orders@boschparts.example', 'Electrical & Mechanical')
ON CONFLICT DO NOTHING;

INSERT INTO purchase_orders (
  id, tenant_id, branch_id, vendor_id, job_card_id, po_number, bay,
  status, subtotal, gst_amount, total_amount, invoice_number, delivery_notes
) VALUES
(
  '88888888-0001-0001-0001-000000000001',
  '11111111-1111-1111-1111-111111111111',
  'bbbbbbbb-0001-0001-0001-000000000001',
  '99999999-0001-0001-0001-000000000001',
  'ffffffff-0001-0001-0001-000000000001',
  'PO-2026-0081',
  'Body Shop Bay 2',
  'DISPATCHED',
  15600.00, 2808.00, 18408.00,
  'INV-CAP-2026-441',
  'Dispatched via Express Courier. Track: EXP-99882.'
)
ON CONFLICT (tenant_id, po_number) DO NOTHING;

INSERT INTO purchase_order_items (purchase_order_id, part_name, oem_number, quantity, unit_price, total_price) VALUES
('88888888-0001-0001-0001-000000000001', 'Front Bumper Assembly (OEM)', '86511-M6000', 1, 12500.00, 12500.00),
('88888888-0001-0001-0001-000000000001', 'Headlamp Bracket Right', '92102-M6000', 1, 2400.00, 2400.00),
('88888888-0001-0001-0001-000000000001', 'Fasteners & Retainer Clips Pack', '86595-2T000', 1, 700.00, 700.00);
