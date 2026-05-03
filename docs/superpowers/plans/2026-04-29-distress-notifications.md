# Distress Notifications Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a new notification-management module with a distress-notification list page, unread or read tabs, backend proxying, persistence, and focused tests.

**Architecture:** Follow the existing status-list pattern already used by refund-records and the action pattern used by browsing-records, but keep this module independent because it models safety alerts. The admin web owns the top-level menu, route, types, API wrapper, and list page; gateway proxies `/admin/notifications/distress-alerts`; evaluation-service owns the `distress_notifications` schema, repository, service, controller, and migration.

**Tech Stack:** Vue 3, Vue Router, Element Plus, Vitest, NestJS, Jest, Mongoose, MongoDB migration scripts.

---

### Task 1: Frontend route, API, and types

**Files:**
- Create: `apps/admin-web/src/api/distress-notifications.ts`
- Create: `apps/admin-web/src/api/distress-notifications.spec.ts`
- Create: `apps/admin-web/src/router/distress-notifications-route.spec.ts`
- Modify: `apps/admin-web/src/router/index.ts`
- Modify: `apps/admin-web/src/layouts/AdminLayout.vue`
- Modify: `apps/admin-web/src/types/admin.ts`

- [ ] Write failing Vitest coverage for route registration and the distress-notifications API wrappers.
- [ ] Run the focused Vitest targets and confirm failure comes from missing files or registration.
- [ ] Add route, menu item, types, and API wrappers with minimal code to satisfy the tests.
- [ ] Re-run the focused Vitest suite until the new frontend wiring tests pass.

### Task 2: Frontend notification list page

**Files:**
- Create: `apps/admin-web/src/views/notifications/DistressNotificationPage.vue`

- [ ] Implement the list page with tabs, list table, and mark-as-read interaction.
- [ ] Re-run route-focused tests and rely on later typecheck for template validation.

### Task 3: Gateway proxy

**Files:**
- Create: `apps/gateway/src/admin/distress-notifications/admin-distress-notifications.controller.ts`
- Create: `apps/gateway/src/admin/distress-notifications/admin-distress-notifications.service.ts`
- Create: `apps/gateway/src/admin/distress-notifications/admin-distress-notifications.service.spec.ts`
- Modify: `apps/gateway/src/admin/admin.module.ts`

- [ ] Write failing Jest coverage for distress-notification list and mark-read proxy calls.
- [ ] Run the focused Jest test and confirm failure comes from missing gateway files.
- [ ] Implement the gateway proxy using the same internal-token request pattern as other admin modules.
- [ ] Re-run the focused Jest test until it passes.

### Task 4: Evaluation-service module

**Files:**
- Create: `apps/evaluation-service/src/distress-notifications/dto/distress-notification-query.dto.ts`
- Create: `apps/evaluation-service/src/distress-notifications/distress-notification.entity.ts`
- Create: `apps/evaluation-service/src/distress-notifications/distress-notifications.controller.ts`
- Create: `apps/evaluation-service/src/distress-notifications/distress-notifications.module.ts`
- Create: `apps/evaluation-service/src/distress-notifications/distress-notifications.repository.ts`
- Create: `apps/evaluation-service/src/distress-notifications/distress-notifications.service.ts`
- Create: `apps/evaluation-service/src/distress-notifications/distress-notifications.service.spec.ts`
- Modify: `apps/evaluation-service/src/app.module.ts`

- [ ] Write failing Jest coverage for filtered list retrieval and mark-read behavior.
- [ ] Run the focused Jest test and confirm failure comes from missing module files.
- [ ] Implement the distress-notification entity, repository, service, controller, and module.
- [ ] Re-run the focused Jest test until it passes.

### Task 5: Database migration

**Files:**
- Create: `scripts/migrations/20260429-distress-notifications.ts`

- [ ] Add the migration script that creates the `distress_notifications` indexes from the approved design.
- [ ] Verify the script follows the same structure as existing migration scripts.

### Task 6: Verification

**Files:**
- No new files

- [ ] Run targeted tests for `apps/admin-web`, `apps/gateway`, and `apps/evaluation-service`.
- [ ] Run typecheck for the touched packages.
- [ ] Re-run neighboring route and status-list regressions if the focused tests stay stable.
