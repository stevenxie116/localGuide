# Agency Ledger Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a new finance-management submenu for agency ledger details, including filters, summary statistics, delete operations, backend proxying, persistence, and focused tests.

**Architecture:** Follow the existing finance ledger pattern already used by distributor-ledger and escort-ledger, plus the delete flow already used by browsing-records. The admin web owns the submenu, route, types, API wrapper, and list page; gateway proxies `/admin/finance/agency-ledger`; evaluation-service owns the `agency_ledger_records` schema, repository, service, controller, and migration.

**Tech Stack:** Vue 3, Vue Router, Element Plus, Vitest, NestJS, Jest, Mongoose, MongoDB migration scripts.

---

### Task 1: Frontend route, API, and types

**Files:**
- Create: `apps/admin-web/src/api/agency-ledger.ts`
- Create: `apps/admin-web/src/api/agency-ledger.spec.ts`
- Create: `apps/admin-web/src/router/agency-ledger-route.spec.ts`
- Modify: `apps/admin-web/src/router/index.ts`
- Modify: `apps/admin-web/src/layouts/AdminLayout.vue`
- Modify: `apps/admin-web/src/types/admin.ts`

- [ ] Write failing Vitest coverage for route registration and the agency-ledger API wrapper.
- [ ] Run the focused Vitest targets and confirm failure comes from missing files or registration.
- [ ] Add route, submenu item, types, and API wrappers with minimal code to satisfy the tests.
- [ ] Re-run the focused Vitest suite until the new frontend wiring tests pass.

### Task 2: Frontend list page

**Files:**
- Create: `apps/admin-web/src/views/finance/AgencyLedgerPage.vue`

- [ ] Implement the list page with summary cards, agency selector, time-range filter, tabs, table layout, and delete interaction.
- [ ] Re-run route-focused tests and rely on later typecheck for template validation.

### Task 3: Gateway proxy

**Files:**
- Create: `apps/gateway/src/admin/agency-ledger/admin-agency-ledger.controller.ts`
- Create: `apps/gateway/src/admin/agency-ledger/admin-agency-ledger.service.ts`
- Create: `apps/gateway/src/admin/agency-ledger/admin-agency-ledger.service.spec.ts`
- Modify: `apps/gateway/src/admin/admin.module.ts`

- [ ] Write failing Jest coverage for agency-ledger list and delete proxy calls.
- [ ] Run the focused Jest test and confirm failure comes from missing gateway files.
- [ ] Implement the gateway proxy using the same internal-token request pattern as other admin modules.
- [ ] Re-run the focused Jest test until it passes.

### Task 4: Evaluation-service module

**Files:**
- Create: `apps/evaluation-service/src/agency-ledger/dto/agency-ledger-query.dto.ts`
- Create: `apps/evaluation-service/src/agency-ledger/agency-ledger-record.entity.ts`
- Create: `apps/evaluation-service/src/agency-ledger/agency-ledger.controller.ts`
- Create: `apps/evaluation-service/src/agency-ledger/agency-ledger.module.ts`
- Create: `apps/evaluation-service/src/agency-ledger/agency-ledger.repository.ts`
- Create: `apps/evaluation-service/src/agency-ledger/agency-ledger.service.ts`
- Create: `apps/evaluation-service/src/agency-ledger/agency-ledger.service.spec.ts`
- Modify: `apps/evaluation-service/src/app.module.ts`

- [ ] Write failing Jest coverage for filtered list retrieval, summary aggregation, and delete behavior.
- [ ] Run the focused Jest test and confirm failure comes from missing module files.
- [ ] Implement the agency-ledger entity, repository, service, controller, and module.
- [ ] Re-run the focused Jest test until it passes.

### Task 5: Database migration

**Files:**
- Create: `scripts/migrations/20260429-agency-ledger.ts`

- [ ] Add the migration script that creates the `agency_ledger_records` indexes from the approved design.
- [ ] Verify the script follows the same structure as existing migration scripts.

### Task 6: Verification

**Files:**
- No new files

- [ ] Run targeted tests for `apps/admin-web`, `apps/gateway`, and `apps/evaluation-service`.
- [ ] Run typecheck for the touched packages.
- [ ] Re-run adjacent finance regressions if the focused tests stay stable.
