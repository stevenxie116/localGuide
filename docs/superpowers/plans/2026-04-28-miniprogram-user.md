# Mini Program User Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a native WeChat Mini Program frontend prototype for the local escort service user app.

**Architecture:** Create a standalone `miniprogram-user` project with native `WXML/WXSS/JS/JSON` pages, shared mock data, and a structure verification script. The app uses tab navigation for core workflows and ordinary page navigation for booking, safety, settings, and feedback flows.

**Tech Stack:** WeChat Mini Program native framework, JavaScript, WXML, WXSS, PowerShell verification.

---

### Task 1: Verification Script

**Files:**
- Create: `scripts/verify-miniprogram-user.ps1`

- [ ] **Step 1: Write failing verification**

Create a PowerShell script that checks the expected project files, page files, tab bar configuration, and key requirement text coverage.

- [ ] **Step 2: Run verification to confirm RED**

Run: `powershell -ExecutionPolicy Bypass -File scripts/verify-miniprogram-user.ps1`
Expected: FAIL because `miniprogram-user` does not exist yet.

### Task 2: Mini Program Shell

**Files:**
- Create: `miniprogram-user/project.config.json`
- Create: `miniprogram-user/sitemap.json`
- Create: `miniprogram-user/app.json`
- Create: `miniprogram-user/app.js`
- Create: `miniprogram-user/app.wxss`
- Create: `miniprogram-user/utils/mock.js`

- [ ] **Step 1: Add app-level configuration**

Define pages, four tab bar entries, navigation colors, and app metadata.

- [ ] **Step 2: Add global state and shared styles**

Add user profile, permission defaults, design tokens, utility classes, and shared mock data for services, guides, orders, reviews, notifications, and emergency contacts.

### Task 3: User Pages

**Files:**
- Create page sets under `miniprogram-user/pages/home`, `services`, `service-detail`, `guide-detail`, `booking`, `orders`, `order-detail`, `emergency`, `messages`, `profile`, `settings`, `review`.

- [ ] **Step 1: Add home, service, guide, and booking pages**

Cover service discovery, four service categories, ten service items, filtering chips, guide profiles, and booking fields.

- [ ] **Step 2: Add order, emergency, profile, settings, message, and review pages**

Cover order statuses, payment/refund/overtime, emergency call, location sharing, feedback, VIP level, favorites, emergency contacts, font size, permissions, notifications, evaluation, and complaints.

### Task 4: Verification

**Files:**
- Run: `scripts/verify-miniprogram-user.ps1`

- [ ] **Step 1: Run final verification**

Run: `powershell -ExecutionPolicy Bypass -File scripts/verify-miniprogram-user.ps1`
Expected: PASS with all required project files and requirement coverage present.
