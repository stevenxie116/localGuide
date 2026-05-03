# Task List Design

**Date:** 2026-04-29
**Scope:** 后台新增“任务管�?> 任务列表”管理能�?
**Primary Roles:** `super_admin`, `operator`

---

## 1. Goal

在后台导航中新增一级模块“任务管理”，其下新增子菜单“任务列表”，用于查看用户发布的任�?需求信息，并支持按标题、用户、发布时间检索，按任务类�?tabs 切换查看�?
---

## 2. Recommended Approach

采用独立 `task-listings` 模块实现，而不是挂到订单中心或动态管理�?
推荐理由�?
- 任务/需求是独立业务实体，不属于订单履约或动态内�?- 后续可扩展竞选详情、抢单流、审核流和任务详�?- 不污染现有订单、动态、营销接口
- 当前项目已有列表型后台模块模式，可以直接复用

---

## 3. Scope

### 3.1 Included

- 新增一级菜单“任务管理�?- 新增子菜单“任务列表�?- 支持按标题、用户、发布时间区间查�?- 支持�?tabs 查看全部、竞选、抢�?- 列表页展示任务基础信息、预约信息、达人信息、状�?- 任务数据模型与存储表
- 基础前后端测�?
### 3.2 Excluded

- 任务详情�?- 竞选列表详情弹�?- 抢单/竞选真实业务动�?- 任务编辑与删�?- 导出

---

## 4. Information Architecture

新增一级菜单分组：

- 任务管理
  - 任务列表

建议前端路由�?
- `/tasks/list`

---

## 5. Page Design

### 5.1 Layout

页面遵循现有后台列表页样式，结构分为三块�?
- 顶部筛选区
- tabs �?- 下方表格�?
### 5.2 Filters

- 标题
- 用户
- 发布时间区间

操作按钮�?
- 查询
- 重置

### 5.3 Tabs

- 全部
- 竞�?- 抢单

### 5.4 Table Columns

- 用户
- 性别
- 类型
- 标题
- 内容
- 预约时间
- 预约电话
- 预约位置
- 照片
- 价格
- 达人信息
- 状�?- 创建时间
- 操作

列说明：

- 用户：头像、昵�?- 类型：首期支�?`抢单`、`竞选`
- 照片：单图缩略图展示，无图显示占位块
- 达人信息：已抢单/已支付任务展示达人头像、昵称、性别，未匹配显示“暂无�?- 操作：竞选任务显示“查看竞选”占位按钮，其他状态不做写操作

---

## 6. Data Model

### 6.1 Table

新增集合/表：`task_listings`

### 6.2 Fields

- `taskId`
- `publisher`
  - `userId`
  - `nickname`
  - `avatar`
  - `gender`
  - `phone`
- `taskType`
- `title`
- `content`
- `appointmentAt`
- `contactPhone`
- `location`
- `photos`
- `price`
- `assignedEscort`
  - `escortId`
  - `nickname`
  - `avatar`
  - `gender`
- `status`
- `createdAt`
- `updatedAt`

### 6.3 Enums

- `taskType`
  - `grab`
  - `bid`
- `status`
  - `pending_grab`
  - `paid`
  - `bidding`

### 6.4 Indexes

- `taskId`
- `taskType`
- `status`
- `title`
- `publisher.nickname`
- `publisher.phone`
- `appointmentAt`
- `createdAt`

---

## 7. API Design

### 7.1 Admin APIs

- `GET /admin/tasks/listings`

### 7.2 Query Parameters

- `title`
- `userKeyword`
- `publishedFrom`
- `publishedTo`
- `taskType`

### 7.3 Service Boundary

- `apps/admin-web`
  - 路由、页面、类型、API 和前端测�?- `apps/gateway`
  - 管理端聚合接�?- `apps/evaluation-service`
  - `task-listings` 模块、实体、DTO、repository、service、controller

将模块放�?`evaluation-service`，因为这类后台列表型管理模块已经在该服务侧集中承载�?
---

## 8. Display Rules

- 价格固定保留两位小数
- 无图片时显示占位�?- 无达人信息时显示 `暂无`
- 性别缺失时显�?`未知`
- 发布时间筛选作用于 `createdAt`
- 默认�?`createdAt` 倒序

---

## 9. Testing Strategy

### 9.1 Frontend

- 路由和菜单注册正�?- API 参数传递正�?- tabs 路由页面存在

### 9.2 Gateway

- 查询参数转发正确

### 9.3 Evaluation Service

- 标题、用户、时间区间、任务类型筛选正�?- 默认倒序正确
