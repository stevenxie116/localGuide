# Platform Ledger Design

**Date:** 2026-04-29
**Scope:** 后台新增“财务管�?> 平台收支”管理能�?
**Primary Roles:** `super_admin`, `operator`

---

## 1. Goal

在后台“财务管理”模块下新增子菜单“平台收支”，用于统计和查询平台收�?支出流水，支持按角色、类型、单号和时间筛选，并展示总收入、总支出、盈利状态和盈利额�?
---

## 2. Recommended Approach

采用独立 `platform-ledger-records` 模块实现，而不是拼接现有订单、充值和退款表的即时聚合�?
推荐理由�?
- 平台收支是财务口径数据，不适合依赖前端拼装
- 后续可扩展更多角色、更多流水类型、对账结�?- 列表与汇总卡片能共享同一套统计结�?
---

## 3. Scope

### 3.1 Included

- 财务管理下新增“平台收支�?- 新增 `/finance/platform-ledger` 路由和页�?- 支持按提现角色、类型、单号、时间区间筛�?- 展示总收入、总支出、盈利状态、盈利额统计
- 平台流水数据模型与存储表
- 基础前后端测�?
### 3.2 Excluded

- 导出
- 日志详情�?- 多维图表

---

## 4. Information Architecture

财务管理模块调整为：

- 财务管理
  - 充值记�?  - 提现账户管理
  - 退款记�?  - 平台收支

建议前端路由�?
- `/finance/platform-ledger`

---

## 5. Page Design

### 5.1 Layout

页面分为�?
- 顶部筛选区
- 顶部汇总卡�?- 下方表格�?
### 5.2 Filters

- 提现角色
- 类型
- 单号
- 时间区间

操作按钮�?
- 查询
- 重置

### 5.3 Summary Cards

- 总收�?- 总支�?- 盈亏状�?- 盈利�?
### 5.4 Table Columns

- 角色
- 信息
- 类型
- 金额
- 备注
- 单号
- 时间

列说明：

- 角色：首期支�?`用户`
- 类型：收�?/ 支出
- 信息：头像、昵称、性别
- 备注：例如“用户下单服务”“服务订单退款�?- 金额：收入为正值高亮、支出为负值高�?
---

## 6. Data Model

### 6.1 Table

新增集合/表：`platform_ledger_records`

### 6.2 Fields

- `ledgerRecordId`
- `role`
- `owner`
  - `ownerId`
  - `nickname`
  - `avatar`
  - `gender`
- `direction`
- `amount`
- `remark`
- `orderNo`
- `recordedAt`
- `createdAt`
- `updatedAt`

### 6.3 Enums

- `role`
  - `user`
  - `escort`
  - `merchant`
  - `distributor`
- `direction`
  - `income`
  - `expense`

### 6.4 Indexes

- `ledgerRecordId`
- `role`
- `direction`
- `orderNo`
- `recordedAt`
- `owner.ownerId`
- `owner.nickname`

---

## 7. API Design

### 7.1 Admin APIs

- `GET /admin/finance/platform-ledger`

### 7.2 Query Parameters

- `role`
- `direction`
- `orderNo`
- `recordedFrom`
- `recordedTo`

### 7.3 Response Shape

- `records`
- `summary`
  - `totalIncome`
  - `totalExpense`
  - `profitStatus`
  - `profitAmount`

---

## 8. Display Rules

- 金额统一保留两位小数
- 收入前展�?`+`
- 支出前展�?`-`
- 盈亏状态：收入大于等于支出显示“盈利”，否则“亏损�?- 默认�?`recordedAt` 倒序

---

## 9. Testing Strategy

### 9.1 Frontend

- 路由和菜单注册正�?- 列表查询 API 参数正确
- 汇总结构可消费

### 9.2 Gateway

- 查询参数转发正确

### 9.3 Evaluation Service

- 列表筛选正�?- 汇总金额和盈利状态正�?