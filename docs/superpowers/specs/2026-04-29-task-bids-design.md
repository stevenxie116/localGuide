# Task Bids Design

**Date:** 2026-04-29
**Scope:** 后台新增“任务管�?> 竞选任务列表”管理能�?
**Primary Roles:** `super_admin`, `operator`

---

## 1. Goal

在后台“任务管理”模块下新增子菜单“竞选任务列表”，用于查看达人对竞选类任务的报�?竞选记录，并支持按审核状态和竞选时间筛选，以及对待审核记录执行审核动作�?
---

## 2. Recommended Approach

采用独立 `task-bids` 模块实现，而不是把竞选记录混在任务主表查询中�?
推荐理由�?
- 任务主表和竞选报名记录是不同实体
- 后续可以扩展竞选详情、打分、排序、驳回原因等能力
- 不污染现有任务列表接�?- 可以与“查看竞选”动作自然联�?
---

## 3. Scope

### 3.1 Included

- 任务管理下新增“竞选任务列表�?- 新增 `/tasks/bids` 路由和页�?- 支持按审核状态和竞选时间筛�?- 支持查看任务需求、达人信息、用户、竞选自述、照片、审核信�?- 支持审核动作
- 竞选记录数据模型与存储�?- 基础前后端测�?
### 3.2 Excluded

- 竞选详情页
- 打分排序系统
- 批量审核
- 删除
- 导出

---

## 4. Information Architecture

任务管理模块调整为：

- 任务管理
  - 任务列表
  - 竞选任务列�?
建议前端路由�?
- `/tasks/list`
- `/tasks/bids`

---

## 5. Page Design

### 5.1 Layout

页面遵循现有后台列表页样式，结构分为两块�?
- 顶部筛选区
- 下方表格�?
### 5.2 Filters

- 审核状�?- 竞选时间区�?
操作按钮�?
- 查询
- 重置

### 5.3 Table Columns

- 选择�?- 任务需�?- 达人信息
- 用户
- 达人自述
- 照片
- 竞选时�?- 审核状�?- 审核时间
- 驳回原因
- 操作

列说明：

- 任务需求：展示任务标题
- 达人信息：头像、昵称、性别
- 用户：头像、昵称、性别
- 达人自述：展示报名说�?- 照片：单图或多图首图缩略�?- 驳回原因：无值显示“无�?- 操作：待审核显示“审核”，已审核显示“已审核�?
---

## 6. Data Model

### 6.1 Table

新增集合/表：`task_bids`

### 6.2 Fields

- `bidId`
- `task`
  - `taskId`
  - `title`
- `escort`
  - `escortId`
  - `nickname`
  - `avatar`
  - `gender`
- `publisher`
  - `userId`
  - `nickname`
  - `avatar`
  - `gender`
- `introduction`
- `photos`
- `bidAt`
- `auditStatus`
- `auditedAt`
- `rejectReason`
- `createdAt`
- `updatedAt`

### 6.3 Enums

- `auditStatus`
  - `pending`
  - `approved`
  - `rejected`

### 6.4 Indexes

- `bidId`
- `task.taskId`
- `escort.nickname`
- `publisher.nickname`
- `auditStatus`
- `bidAt`

---

## 7. API Design

### 7.1 Admin APIs

- `GET /admin/tasks/bids`
- `PATCH /admin/tasks/bids/:bidId/audit`

### 7.2 Query Parameters

- `auditStatus`
- `bidFrom`
- `bidTo`
- `taskId` 可选，用于从任务列表跳转联�?
### 7.3 Service Boundary

- `apps/admin-web`
  - 路由、页面、类型、API 和前端测�?- `apps/gateway`
  - 管理端聚合接�?- `apps/evaluation-service`
  - `task-bids` 模块、实体、DTO、repository、service、controller

---

## 8. Display Rules

- 驳回原因为空时显�?`无`
- 照片为空时显示占位块
- 审核时间为空时显�?`无`
- 审核状态用标签显示
- 默认�?`bidAt` 倒序

---

## 9. Testing Strategy

### 9.1 Frontend

- 路由和菜单注册正�?- API 参数和审核调用正�?- 任务列表的“查看竞选”能跳转到新页面

### 9.2 Gateway

- 查询和审核请求转发正�?
### 9.3 Evaluation Service

- 审核状态、时间区间、taskId 筛选正�?- 审核更新正确
