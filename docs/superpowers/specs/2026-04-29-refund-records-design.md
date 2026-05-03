# Refund Records Design

**Date:** 2026-04-29
**Scope:** 后台新增“财务管�?> 退款记录”管理能�?
**Primary Roles:** `super_admin`, `operator`

---

## 1. Goal

在后台“财务管理”模块下新增子菜单“退款记录”，用于查看退款申请和退款处理记录，并支持按退款单号、来源单号、用户、订单类型和记录时间筛选，同时展示退款金额汇总和状态分布�?
---

## 2. Recommended Approach

采用独立 `refund-records` 模块实现，而不是直接复用订单详情中的退款字段�?
推荐理由�?
- 退款记录属于财务流水，不是订单主档
- 后续可扩展退款日志、对账、失败重�?- 不污染现有订单和充值记录接�?- 汇总卡片、tabs、日志查看更适合独立模块

---

## 3. Scope

### 3.1 Included

- 财务管理下新增“退款记录�?- 新增 `/finance/refund-records` 路由和页�?- 展示顶部汇总卡�?- 支持按退款单号、来源单号、用户、订单类型、记录时间筛�?- 支持 tabs：全部、退款中、退款成功、退款失�?- 列表中支持“退款日志”占位动�?- 退款记录数据模型与存储�?- 基础前后端测�?
### 3.2 Excluded

- 真实退款日志详情页
- 人工重试退�?- 退款审批流
- 导出

---

## 4. Information Architecture

财务管理模块调整为：

- 财务管理
  - 充值记�?  - 提现账户管理
  - 退款记�?
建议前端路由�?
- `/finance/refund-records`

---

## 5. Page Design

### 5.1 Layout

页面分为�?
- 顶部汇总卡�?- 顶部筛选区
- tabs �?- 下方表格�?
### 5.2 Summary Cards

- 累计退款金额（元）
- 退款中金额（元�?- 退款成功金额（元）
- 退款失败金额（元）

### 5.3 Filters

- 退款单�?- 来源单号
- 用户
- 订单类型
- 记录时间区间

操作按钮�?
- 查询
- 重置

### 5.4 Tabs

- 全部
- 退款中
- 退款成�?- 退款失�?
### 5.5 Table Columns

- 退款单�?- 用户信息
- 来源单号
- 退款金�?- 订单类型
- 退款类�?- 退款状�?- 退款原�?- 记录时间
- 操作

操作�?
- 退款日�?
---

## 6. Data Model

### 6.1 Table

新增集合/表：`refund_records`

### 6.2 Fields

- `refundRecordId`
- `refundNo`
- `sourceOrderNo`
- `user`
  - `userId`
  - `nickname`
  - `avatar`
  - `gender`
- `refundAmount`
- `orderType`
- `refundType`
- `refundStatus`
- `refundReason`
- `recordedAt`
- `logs`
  - `flowNo`
  - `refundAmount`
  - `refundStatus`
  - `recordedAt`
  - `operatorName`
- `createdAt`
- `updatedAt`

### 6.3 Enums

- `orderType`
  - `service_order`
  - `activity_order`
  - `merchant_order`
- `refundType`
  - `user_cancel`
  - `service_exception`
  - `merchant_refund`
- `refundStatus`
  - `processing`
  - `success`
  - `failed`

### 6.4 Indexes

- `refundRecordId`
- `refundNo`
- `sourceOrderNo`
- `refundStatus`
- `orderType`
- `recordedAt`
- `user.userId`
- `user.nickname`

---

## 7. API Design

### 7.1 Admin APIs

- `GET /admin/finance/refund-records`

### 7.2 Query Parameters

- `refundNo`
- `sourceOrderNo`
- `userKeyword`
- `orderType`
- `refundStatus`
- `recordedFrom`
- `recordedTo`

### 7.3 Service Boundary

- `apps/admin-web`
  - 路由、页面、类型、API 和前端测�?- `apps/gateway`
  - 管理端聚合接�?- `apps/evaluation-service`
  - `refund-records` 模块、实体、DTO、repository、service、controller

---

## 8. Display Rules

- 金额统一保留两位小数
- 无退款原因时显示 `无`
- 用户头像为空时显示昵称首字占�?- 默认�?`recordedAt` 倒序

---

## 9. Testing Strategy

### 9.1 Frontend

- 路由和菜单注册正�?- 列表查询 API 参数正确
- 汇总结构可消费

### 9.2 Gateway

- 查询参数转发正确

### 9.3 Evaluation Service

- 列表筛选正�?- 汇总金额统计正�?- tabs 统计正确
