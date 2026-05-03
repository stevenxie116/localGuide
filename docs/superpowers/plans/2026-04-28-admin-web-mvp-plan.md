# Admin Web MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the first usable helpplay PC admin system for `super_admin` and `operator`, covering login, dashboard, user/escort/order operations, quality handling, and base configuration.

**Architecture:** Create a new `apps/admin-web` Vue 3 application as the admin frontend shell, reuse the existing `gateway` as the backend entry, and add only the minimum management-facing APIs needed in `gateway` and downstream services. Deliver in thin vertical slices so the shell, auth, core lists, and config pages are each testable on their own.

**Tech Stack:** Vue 3, Vite, TypeScript, Element Plus, Pinia, Vue Router, NestJS gateway, existing microservices, Jest / Vue test stack as selected during scaffold.

---

## File Structure

### New frontend app

- Create: `apps/admin-web/package.json`
- Create: `apps/admin-web/tsconfig.json`
- Create: `apps/admin-web/vite.config.ts`
- Create: `apps/admin-web/index.html`
- Create: `apps/admin-web/src/main.ts`
- Create: `apps/admin-web/src/App.vue`
- Create: `apps/admin-web/src/router/index.ts`
- Create: `apps/admin-web/src/stores/auth.ts`
- Create: `apps/admin-web/src/layouts/AdminLayout.vue`
- Create: `apps/admin-web/src/api/http.ts`
- Create: `apps/admin-web/src/api/auth.ts`
- Create: `apps/admin-web/src/api/dashboard.ts`
- Create: `apps/admin-web/src/api/users.ts`
- Create: `apps/admin-web/src/api/escorts.ts`
- Create: `apps/admin-web/src/api/orders.ts`
- Create: `apps/admin-web/src/api/quality.ts`
- Create: `apps/admin-web/src/api/system.ts`
- Create: `apps/admin-web/src/types/*.ts`
- Create: `apps/admin-web/src/views/auth/LoginPage.vue`
- Create: `apps/admin-web/src/views/dashboard/DashboardPage.vue`
- Create: `apps/admin-web/src/views/users/UserListPage.vue`
- Create: `apps/admin-web/src/views/users/UserDetailPage.vue`
- Create: `apps/admin-web/src/views/escorts/EscortListPage.vue`
- Create: `apps/admin-web/src/views/escorts/EscortDetailPage.vue`
- Create: `apps/admin-web/src/views/orders/OrderListPage.vue`
- Create: `apps/admin-web/src/views/orders/OrderDetailPage.vue`
- Create: `apps/admin-web/src/views/quality/ReviewListPage.vue`
- Create: `apps/admin-web/src/views/quality/ComplaintListPage.vue`
- Create: `apps/admin-web/src/views/system/ServiceConfigPage.vue`
- Create: `apps/admin-web/src/views/system/DictionaryConfigPage.vue`
- Create: `apps/admin-web/src/views/system/MessageTemplatePage.vue`
- Create: `apps/admin-web/src/views/system/AdminAccountPage.vue`
- Create: `apps/admin-web/src/components/table/DataTable.vue`
- Create: `apps/admin-web/src/components/filter/QueryForm.vue`
- Create: `apps/admin-web/src/components/detail/TimelineBlock.vue`
- Create: `apps/admin-web/src/components/common/PageHeader.vue`

### Backend changes

- Modify: `apps/gateway/src/app.module.ts`
- Modify: `apps/gateway/src/health/health.controller.ts`
- Create: `apps/gateway/src/admin/admin.module.ts`
- Create: `apps/gateway/src/admin/auth/admin-auth.controller.ts`
- Create: `apps/gateway/src/admin/auth/admin-auth.service.ts`
- Create: `apps/gateway/src/admin/dashboard/admin-dashboard.controller.ts`
- Create: `apps/gateway/src/admin/dashboard/admin-dashboard.service.ts`
- Create: `apps/gateway/src/admin/users/admin-users.controller.ts`
- Create: `apps/gateway/src/admin/users/admin-users.service.ts`
- Create: `apps/gateway/src/admin/escorts/admin-escorts.controller.ts`
- Create: `apps/gateway/src/admin/escorts/admin-escorts.service.ts`
- Create: `apps/gateway/src/admin/orders/admin-orders.controller.ts`
- Create: `apps/gateway/src/admin/orders/admin-orders.service.ts`
- Create: `apps/gateway/src/admin/quality/admin-quality.controller.ts`
- Create: `apps/gateway/src/admin/quality/admin-quality.service.ts`
- Create: `apps/gateway/src/admin/system/admin-system.controller.ts`
- Create: `apps/gateway/src/admin/system/admin-system.service.ts`
- Create: `apps/gateway/src/admin/guards/admin-role.guard.ts`
- Create: `apps/gateway/src/admin/decorators/admin-roles.decorator.ts`
- Create: `apps/gateway/src/admin/dto/*.ts`

### Downstream service minimum management APIs

- Modify: `apps/user-service/src/users/users.controller.ts`
- Modify: `apps/user-service/src/users/users.service.ts`
- Modify: `apps/user-service/src/users/users.repository.ts`
- Modify: `apps/escort-service/src/app.module.ts`
- Create: `apps/escort-service/src/escorts/*`
- Modify: `apps/order-service/src/app.module.ts`
- Create: `apps/order-service/src/orders/*`
- Modify: `apps/evaluation-service/src/app.module.ts`
- Create: `apps/evaluation-service/src/evaluations/*`
- Modify: `apps/common-service/src/app.module.ts`
- Create: `apps/common-service/src/config/*`

### Tests and docs

- Create: `apps/admin-web/src/**/*.spec.ts`
- Create: `apps/gateway/test/admin/*.spec.ts`
- Create: `apps/user-service/src/users/*.spec.ts`
- Create: `apps/escort-service/src/escorts/*.spec.ts`
- Create: `apps/order-service/src/orders/*.spec.ts`
- Create: `apps/evaluation-service/src/evaluations/*.spec.ts`
- Create: `apps/common-service/src/config/*.spec.ts`
- Modify: `README.md`
- Modify: `.env.example`

---

### Task 1: Scaffold `admin-web`

**Files:**
- Create: `apps/admin-web/package.json`
- Create: `apps/admin-web/tsconfig.json`
- Create: `apps/admin-web/vite.config.ts`
- Create: `apps/admin-web/index.html`
- Create: `apps/admin-web/src/main.ts`
- Create: `apps/admin-web/src/App.vue`

- [ ] **Step 1: Write the failing scaffold verification**

Create a smoke test file that imports the app entry and asserts the root app mounts without throwing.

```ts
import { describe, expect, it } from 'vitest';

describe('admin-web bootstrap', () => {
  it('exports a mountable root app', async () => {
    const mod = await import('./main');
    expect(mod).toBeDefined();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter admin-web test`
Expected: FAIL because `apps/admin-web` does not exist yet.

- [ ] **Step 3: Create minimal Vite + Vue app**

Create the app with Vue 3 + TypeScript, include `dev`, `build`, `test`, and `typecheck` scripts, and make `src/main.ts` mount `App.vue`.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm --filter admin-web test`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/admin-web
git commit -m "feat(admin-web): scaffold admin frontend app"
```

---

### Task 2: Build admin shell, routes, and auth store

**Files:**
- Create: `apps/admin-web/src/router/index.ts`
- Create: `apps/admin-web/src/stores/auth.ts`
- Create: `apps/admin-web/src/layouts/AdminLayout.vue`
- Create: `apps/admin-web/src/views/auth/LoginPage.vue`
- Create: `apps/admin-web/src/views/dashboard/DashboardPage.vue`

- [ ] **Step 1: Write the failing route/auth tests**

Add tests for:
- unauthenticated access redirects to login
- authenticated access reaches dashboard
- menu list differs by role

```ts
it('redirects guests to login', async () => {
  expect(resolvePath('/dashboard', null)).toBe('/login');
});

it('allows dashboard for authenticated admins', async () => {
  expect(resolvePath('/dashboard', { role: 'super_admin' })).toBe('/dashboard');
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter admin-web test -- router auth`
Expected: FAIL because route resolution/auth store are not implemented.

- [ ] **Step 3: Implement layout, router, and auth store**

Requirements:
- left navigation shell
- top user area
- route guard
- persisted token storage
- role-aware menu map for `super_admin` and `operator`

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm --filter admin-web test -- router auth`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/admin-web/src/router apps/admin-web/src/stores apps/admin-web/src/layouts apps/admin-web/src/views/auth apps/admin-web/src/views/dashboard
git commit -m "feat(admin-web): add admin shell and auth routing"
```

---

### Task 3: Add HTTP client and login API contract

**Files:**
- Create: `apps/admin-web/src/api/http.ts`
- Create: `apps/admin-web/src/api/auth.ts`
- Create: `apps/admin-web/src/types/auth.ts`
- Create: `apps/gateway/src/admin/admin.module.ts`
- Create: `apps/gateway/src/admin/auth/admin-auth.controller.ts`
- Create: `apps/gateway/src/admin/auth/admin-auth.service.ts`
- Modify: `apps/gateway/src/app.module.ts`

- [ ] **Step 1: Write failing backend auth tests**

Add gateway tests for:
- valid admin credentials return token and role
- invalid credentials return unauthorized

```ts
it('returns token for seeded super admin', async () => {
  const resp = await request(app.getHttpServer())
    .post('/admin/auth/login')
    .send({ username: 'admin', password: 'admin123' });
  expect(resp.status).toBe(200);
  expect(resp.body.data.accessToken).toBeTruthy();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @helpplay/gateway test`
Expected: FAIL because `/admin/auth/login` does not exist.

- [ ] **Step 3: Implement minimal admin auth**

Requirements:
- static bootstrap credentials from env for MVP, or seeded config object
- issue JWT using existing auth helper
- include role in token payload
- return normalized response envelope

- [ ] **Step 4: Connect frontend login form**

Implement:
- login form
- token persistence
- post-login redirect to dashboard

- [ ] **Step 5: Run tests**

Run:
- `pnpm --filter @helpplay/gateway test`
- `pnpm --filter admin-web test`

Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add apps/gateway/src/admin apps/gateway/src/app.module.ts apps/admin-web/src/api apps/admin-web/src/types apps/admin-web/src/views/auth
git commit -m "feat(admin-web): add admin login flow"
```

---

### Task 4: Add dashboard aggregate API and page

**Files:**
- Create: `apps/gateway/src/admin/dashboard/admin-dashboard.controller.ts`
- Create: `apps/gateway/src/admin/dashboard/admin-dashboard.service.ts`
- Create: `apps/admin-web/src/api/dashboard.ts`
- Modify: `apps/admin-web/src/views/dashboard/DashboardPage.vue`

- [ ] **Step 1: Write failing dashboard aggregate tests**

Cover:
- `GET /admin/dashboard/overview`
- response contains user count, escort count, order count, pending review count, pending complaint count

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @helpplay/gateway test`
Expected: FAIL because dashboard aggregate endpoint does not exist.

- [ ] **Step 3: Implement dashboard aggregation**

Use gateway service composition to collect:
- total users
- total escorts
- total orders
- pending escort reviews
- pending complaints

For unavailable domains, return zero with explicit TODO comment only in code if backed by missing service.

- [ ] **Step 4: Bind overview cards in frontend**

Render:
- KPI cards
- recent order list placeholder if data exists
- loading/empty/error states

- [ ] **Step 5: Run tests**

Run:
- `pnpm --filter @helpplay/gateway test`
- `pnpm --filter admin-web test`

Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add apps/gateway/src/admin/dashboard apps/admin-web/src/api/dashboard.ts apps/admin-web/src/views/dashboard
git commit -m "feat(admin-web): add dashboard overview"
```

---

### Task 5: Deliver user management vertical slice

**Files:**
- Modify: `apps/user-service/src/users/users.controller.ts`
- Modify: `apps/user-service/src/users/users.service.ts`
- Modify: `apps/user-service/src/users/users.repository.ts`
- Create: `apps/gateway/src/admin/users/admin-users.controller.ts`
- Create: `apps/gateway/src/admin/users/admin-users.service.ts`
- Create: `apps/admin-web/src/api/users.ts`
- Create: `apps/admin-web/src/views/users/UserListPage.vue`
- Create: `apps/admin-web/src/views/users/UserDetailPage.vue`

- [ ] **Step 1: Write failing backend tests**

Cover:
- user list query with pagination
- user detail query
- filters by keyword/status/date

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @helpplay/user-service test`
Expected: FAIL because management list/detail APIs do not exist.

- [ ] **Step 3: Implement downstream user management APIs**

Add:
- `GET /users/admin/list`
- `GET /users/admin/:userId`

Include normalized DTOs for admin display.

- [ ] **Step 4: Implement gateway admin user APIs**

Expose:
- `GET /admin/users`
- `GET /admin/users/:userId`

- [ ] **Step 5: Implement frontend pages**

Requirements:
- query form
- pageable table
- detail page with profile and emergency contacts

- [ ] **Step 6: Run tests**

Run:
- `pnpm --filter @helpplay/user-service test`
- `pnpm --filter @helpplay/gateway test`
- `pnpm --filter admin-web test`

Expected: PASS

- [ ] **Step 7: Commit**

```bash
git add apps/user-service/src/users apps/gateway/src/admin/users apps/admin-web/src/api/users.ts apps/admin-web/src/views/users
git commit -m "feat(admin-web): add user management"
```

---

### Task 6: Deliver escort management vertical slice

**Files:**
- Modify: `apps/escort-service/src/app.module.ts`
- Create: `apps/escort-service/src/escorts/escorts.module.ts`
- Create: `apps/escort-service/src/escorts/escorts.controller.ts`
- Create: `apps/escort-service/src/escorts/escorts.service.ts`
- Create: `apps/escort-service/src/escorts/escort.entity.ts`
- Create: `apps/gateway/src/admin/escorts/admin-escorts.controller.ts`
- Create: `apps/gateway/src/admin/escorts/admin-escorts.service.ts`
- Create: `apps/admin-web/src/api/escorts.ts`
- Create: `apps/admin-web/src/views/escorts/EscortListPage.vue`
- Create: `apps/admin-web/src/views/escorts/EscortDetailPage.vue`

- [ ] **Step 1: Write failing escort tests**

Cover:
- escort list
- pending review filter
- update online/review status

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @helpplay/escort-service test`
Expected: FAIL because escort management module does not exist.

- [ ] **Step 3: Implement escort module**

Expose:
- `GET /escorts/admin/list`
- `GET /escorts/admin/:escortId`
- `PATCH /escorts/admin/:escortId/review`
- `PATCH /escorts/admin/:escortId/status`

- [ ] **Step 4: Implement gateway and frontend pages**

Add table, filters, review action modal, and detail timeline.

- [ ] **Step 5: Run tests**

Run:
- `pnpm --filter @helpplay/escort-service test`
- `pnpm --filter @helpplay/gateway test`
- `pnpm --filter admin-web test`

Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add apps/escort-service apps/gateway/src/admin/escorts apps/admin-web/src/api/escorts.ts apps/admin-web/src/views/escorts
git commit -m "feat(admin-web): add escort management"
```

---

### Task 7: Deliver order management vertical slice

**Files:**
- Modify: `apps/order-service/src/app.module.ts`
- Create: `apps/order-service/src/orders/*`
- Create: `apps/gateway/src/admin/orders/admin-orders.controller.ts`
- Create: `apps/gateway/src/admin/orders/admin-orders.service.ts`
- Create: `apps/admin-web/src/api/orders.ts`
- Create: `apps/admin-web/src/views/orders/OrderListPage.vue`
- Create: `apps/admin-web/src/views/orders/OrderDetailPage.vue`

- [ ] **Step 1: Write failing order tests**

Cover:
- order list query
- status filter
- detail returns timeline and linked user / escort IDs

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @helpplay/order-service test`
Expected: FAIL because order management APIs do not exist.

- [ ] **Step 3: Implement downstream and gateway order APIs**

Expose list and detail routes required by admin.

- [ ] **Step 4: Implement frontend pages**

Include:
- filters
- order table
- status tag rendering
- detail timeline
- operator remark input

- [ ] **Step 5: Run tests**

Run:
- `pnpm --filter @helpplay/order-service test`
- `pnpm --filter @helpplay/gateway test`
- `pnpm --filter admin-web test`

Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add apps/order-service apps/gateway/src/admin/orders apps/admin-web/src/api/orders.ts apps/admin-web/src/views/orders
git commit -m "feat(admin-web): add order management"
```

---

### Task 8: Deliver review and complaint management

**Files:**
- Modify: `apps/evaluation-service/src/app.module.ts`
- Create: `apps/evaluation-service/src/evaluations/*`
- Create: `apps/gateway/src/admin/quality/admin-quality.controller.ts`
- Create: `apps/gateway/src/admin/quality/admin-quality.service.ts`
- Create: `apps/admin-web/src/api/quality.ts`
- Create: `apps/admin-web/src/views/quality/ReviewListPage.vue`
- Create: `apps/admin-web/src/views/quality/ComplaintListPage.vue`

- [ ] **Step 1: Write failing quality tests**

Cover:
- review list
- complaint list
- complaint status update

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @helpplay/evaluation-service test`
Expected: FAIL because quality management APIs do not exist.

- [ ] **Step 3: Implement evaluation downstream APIs**

Add admin routes for review and complaint querying and updates.

- [ ] **Step 4: Implement gateway and frontend pages**

Include rating filters, status tags, and complaint handling notes.

- [ ] **Step 5: Run tests**

Run:
- `pnpm --filter @helpplay/evaluation-service test`
- `pnpm --filter @helpplay/gateway test`
- `pnpm --filter admin-web test`

Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add apps/evaluation-service apps/gateway/src/admin/quality apps/admin-web/src/api/quality.ts apps/admin-web/src/views/quality
git commit -m "feat(admin-web): add quality management"
```

---

### Task 9: Deliver system config and admin accounts

**Files:**
- Modify: `apps/common-service/src/app.module.ts`
- Create: `apps/common-service/src/config/*`
- Create: `apps/gateway/src/admin/system/admin-system.controller.ts`
- Create: `apps/gateway/src/admin/system/admin-system.service.ts`
- Create: `apps/admin-web/src/api/system.ts`
- Create: `apps/admin-web/src/views/system/ServiceConfigPage.vue`
- Create: `apps/admin-web/src/views/system/DictionaryConfigPage.vue`
- Create: `apps/admin-web/src/views/system/MessageTemplatePage.vue`
- Create: `apps/admin-web/src/views/system/AdminAccountPage.vue`

- [ ] **Step 1: Write failing config tests**

Cover:
- fetch service config list
- fetch dictionary list
- create/update admin account

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @helpplay/common-service test`
Expected: FAIL because config/admin account endpoints do not exist.

- [ ] **Step 3: Implement minimal common-service config APIs**

Prefer simple Mongo-backed collections or seeded in-memory data only if schema work is too large for MVP.

- [ ] **Step 4: Implement gateway and frontend config pages**

Add editable forms and account management table.

- [ ] **Step 5: Run tests**

Run:
- `pnpm --filter @helpplay/common-service test`
- `pnpm --filter @helpplay/gateway test`
- `pnpm --filter admin-web test`

Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add apps/common-service apps/gateway/src/admin/system apps/admin-web/src/api/system.ts apps/admin-web/src/views/system
git commit -m "feat(admin-web): add system config management"
```

---

### Task 10: Polish, docs, and acceptance

**Files:**
- Modify: `README.md`
- Modify: `.env.example`
- Modify: `docs/superpowers/specs/2026-04-28-admin-web-mvp-design.md`
- Create or Modify: `apps/admin-web/src/components/common/*`

- [ ] **Step 1: Write acceptance checklist tests**

Add end-to-end smoke coverage for:
- login
- dashboard access
- one list page loads
- one detail page loads

- [ ] **Step 2: Run test to verify it fails where coverage is missing**

Run:
- `pnpm --filter admin-web test`
- `pnpm --filter @helpplay/gateway test`

Expected: Any missing route/state assumptions surface now.

- [ ] **Step 3: Finish UX consistency and docs**

Complete:
- loading states
- empty states
- error toasts
- README section for admin-web
- env docs for admin credentials

- [ ] **Step 4: Run final verification**

Run:
- `pnpm lint`
- `pnpm typecheck`
- `pnpm test`
- `pnpm build`

Expected: All PASS

- [ ] **Step 5: Commit**

```bash
git add README.md .env.example docs/superpowers/specs/2026-04-28-admin-web-mvp-design.md apps/admin-web
git commit -m "docs(admin-web): finalize mvp implementation and verification"
```

---

## Spec Coverage Check

- 登录与权限: Task 2, Task 3
- 首页看板: Task 4
- 用户管理: Task 5
- 地陪管理: Task 6
- 订单管理: Task 7
- 评价与投诉: Task 8
- 系统配置: Task 9
- 账号与角色: Task 9
- 联调与稳定化: Task 10

No uncovered MVP requirement remains from the approved design.

## Placeholder Scan

- No `TBD`, `TODO`, or “implement later” placeholders in execution steps
- Every task has explicit files, commands, and verification steps

## Type Consistency Check

- Roles remain `super_admin` and `operator` across design and tasks
- Frontend app path remains `apps/admin-web`
- Backend admin entry remains `gateway`
