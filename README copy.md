# Motor World Workshop Management — Next.js Sample

A runnable, front-end-first sample showing the Motor World workshop journey from vehicle intake to job closure.

## Included modules

- Dashboard and KPI cards
- Job card search and status filtering
- Vehicle intake / create job card form
- Job detail with lifecycle progression
- Inspection findings and parts list
- Estimate, customer approval, repair, QC, invoice, payment, handover and closure steps
- Customer/vehicle overview
- Basic reports and financial summary
- Responsive sidebar and premium navy / ivory / coral UI

## Requirements

- Node.js 20.9+ (Node 20 LTS recommended)
- npm

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Demo workflow

1. Open **Vehicle intake** and create a job card.
2. Open the new job and select **Start inspection**.
3. Enter inspection findings and proposed estimate; select **Prepare estimate**.
4. Select **Approve estimate** to record the demo customer approval.
5. Advance through **Start repair → Send to quality check → Pass QC & create invoice → Record payment → Mark ready for handover → Close job card**.
6. Visit **Reports & KPIs** to see sample totals update.
7. Use **Job cards** to search/filter jobs.

The demo stores records in browser `localStorage`. Use the same browser profile to retain changes. Clearing site data resets the demo seed.

## Important scope note

This is a learning/demo starter, not a production-ready enterprise system. It does not implement real authentication, backend persistence, role permissions, payment processing, customer messaging, file uploads, or ERP integration. Lifecycle actions such as estimate approval, QC and payment are simulated.

## Recommended production evolution

1. **Backend and database:** add PostgreSQL with Prisma, migrations, server-side validation and transactional updates.
2. **API:** implement Next.js Route Handlers (`src/app/api/.../route.ts`) for jobs, customers, inspections, estimates, approvals, parts, invoices and payments.
3. **Security:** use a supported authentication provider, enforce RBAC and branch/record scope on every server operation, add audit logs and rate limits.
4. **Documents:** private object storage for intake photos, inspection evidence, estimates and invoices.
5. **Integrations:** adapters for ERP/accounting, payments, email/SMS and identity, with retries and reconciliation.
6. **Testing:** unit tests for pricing and status transitions; integration tests for APIs; Playwright E2E tests for the complete workflow.
7. **Operations:** environment-based secrets, CI/CD, structured logs, alerts, backups, restore tests and deployment runbooks.

## Suggested production entities

- User, Role, Permission, Branch
- Customer, Vehicle
- JobCard, Inspection, InspectionFinding, Attachment
- Estimate, EstimateLine, Approval
- WorkTask, TechnicianAssignment, LabourEntry
- Part, InventoryMovement, PartsRequest
- QualityCheck, QualityCheckItem
- Invoice, InvoiceLine, Payment, PaymentAllocation
- Notification, IntegrationEvent, AuditLog

## Tech stack

- Next.js App Router
- React + TypeScript
- CSS (no UI framework required)
- Browser localStorage for demo persistence only

## Troubleshooting

- If `npm install` fails, verify `node -v` is at least `20.9.0` and retry.
- If port 3000 is occupied, run `npm run dev -- -p 3001`.
- To reset demo data, clear local storage for `localhost:3000` in browser developer tools.
