# Recharge Records Design

**Date:** 2026-04-29
**Scope:** 后台新增“财务管�?> 充值记录”管理能�?
**Primary Roles:** `super_admin`, `operator`

---

## 1. Goal

在后台导航中新增一级模块“财务管理”，其下新增子菜单“充值记录”，用于查看用户充值记录，并支持按充值单号、用户、支付方式、支付状态和下单时间区间筛选�?
---

## 2. Recommended Approach

采用独立 `recharge-records` 模块实现，而不是挂到用户管理或订单中心�?
推荐理由�?
- 充值记录属于财务支付数据，不属于用户主档或订单履约
- 后续可以扩展退款、对账、导出、支付流水详�?- 不污染现有用户和订单接口
- 列表查询型场景适合复用当前后台模块模式

---

## 3. Scope

### 3.1 Included

- 新增一级菜单“财务管理�?- 新增子菜单“充值记录�?- 支持列表筛选：充值单号、用户、支付方式、支付状态、下单时�?- 支持导出占位按钮
- 充值记录数据模型与存储�?- 基础前后端测�?
### 3.2 Excluded

- 真实导出任务
- 充值详情页
- 退款流
- 支付重试

---

## 4. Information Architecture

新增一级菜单：

- 财务管理
  - 充值记�?
建议前端路由�?
- `/finance/recharge-records`

---

## 5. Page Design

### 5.1 Layout

页面遵循现有后台列表页样式，结构分为三块�?
- 顶部提示�?- 顶部筛选区
- 下方表格�?
### 5.2 Filters

- 充值单�?- 用户
- 支付方式
- 支付状�?- 下单时间区间

操作按钮�?
- 查询
- 重置
- 导出

### 5.3 Table Columns

- 用户信息
- 充值单�?- 充值金�?- 赠送金�?- 支付方式
- 支付状�?- 套餐
- 系统备注
- 提交时间
- 支付时间
- 操作

列说明：

- 用户信息：头像、昵称、性别
- 支付方式：标签显�?- 支付状态：标签显示
- 支付时间为空时显示“无�?- 操作列首期使用“详情”占位按�?
---

## 6. Data Model

### 6.1 Table

新增集合/表：`recharge_records`

### 6.2 Fields

- `rechargeRecordId`
- `user`
  - `userId`
  - `nickname`
  - `avatar`
  - `gender`
- `rechargeNo`
- `rechargeAmount`
- `giftAmount`
- `paymentMethod`
- `paymentStatus`
- `packageName`
- `systemRemark`
- `submittedAt`
- `paidAt`
- `thirdPartyTradeNo`
- `createdAt`
- `updatedAt`

### 6.3 Enums

- `paymentMethod`
  - `wechat`
  - `alipay`
  - `balance`
- `paymentStatus`
  - `unpaid`
  - `paid`
  - `closed`

### 6.4 Indexes

- `rechargeRecordId`
- `rechargeNo`
- `paymentMethod`
- `paymentStatus`
- `submittedAt`
- `paidAt`
- `user.userId`
- `user.nickname`

---

## 7. API Design

### 7.1 Admin APIs

- `GET /admin/finance/recharge-records`

### 7.2 Query Parameters

- `rechargeNo`
- `userKeyword`
- `paymentMethod`
- `paymentStatus`
- `submittedFrom`
- `submittedTo`

### 7.3 Service Boundary

- `apps/admin-web`
  - 路由、页面、类型、API 和前端测�?- `apps/gateway`
  - 管理端聚合接�?- `apps/evaluation-service`
  - `recharge-records` 模块、实体、DTO、repository、service、controller

---

## 8. Display Rules

- 充值金额、赠送金额保留两位小�?- 支付时间为空时显�?`无`
- 系统备注为空时显�?`无`
- 用户头像为空时显示昵称首字占�?- 默认�?`submittedAt` 倒序

---

## 9. Testing Strategy

### 9.1 Frontend

- 路由和菜单注册正�?- 列表查询 API 参数正确

### 9.2 Gateway

- 查询参数转发正确

### 9.3 Evaluation Service

- 列表筛选正�?- 默认倒序正确
