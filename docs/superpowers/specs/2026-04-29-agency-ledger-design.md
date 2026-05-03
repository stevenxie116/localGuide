# Agency Ledger Design

**Date:** 2026-04-29
**Scope:** 后台管理新增“财务管�?> 代理商明细�?
**Primary Roles:** `super_admin`, `operator`

---

## 1. Goal

在后台“财务管理”模块下新增“代理商明细”子菜单，用于查看代理商账户的收入和支出流水。页面以列表查询为主，支持按代理商和创建时间筛选，提供“全�?/ 收入 / 支出”标签切换、金额统计和单条删除操作，方便运营和财务核账�?
---

## 2. Recommended Approach

采用独立 `agency-ledger` 模块实现，而不是从代理商列表中的累计收益字段反推流水�?
推荐理由�?- 财务流水与代理商基础资料是两种不同的数据职责
- 独立模块可以直接承接删除、导出占位、来源订单追踪等后台动作
- 能和 `platform-ledger`、`escort-ledger`、`distributor-ledger` 保持统一结构

---

## 3. Scope

### 3.1 Included

- 财务管理新增“代理商明细”菜�?- 新增 `/finance/agency-ledger` 路由和列表页
- 支持按代理商、创建时间筛�?- 支持“全�?/ 收入 / 支出”标签切�?- 展示累计收入、累计支出、净收支、记录数统计
- 支持删除单条代理商流�?- 新增代理商明细数据模型、查询接口、删除接口和数据库索�?- 补齐前后端定向测�?
### 3.2 Excluded

- Excel 导出文件
- 批量删除
- 流水编辑
- 来源订单详情跳转

---

## 4. Information Architecture

财务管理模块调整为：

- 财务管理
  - 充值记�?  - 提现账户管理
  - 退款记�?  - 平台收支
  - 达人收支明细
  - 分销商明�?  - 代理商明�?
前端路由�?- `/finance/agency-ledger`

---

## 5. Page Design

### 5.1 Layout

页面分为�?- 顶部统计卡片
- 筛选区
- 标签�?- 列表�?
### 5.2 Filters

- 代理筛�?  - 下拉选择代理�?- 创建时间区间
- 查询
- 重置
- 导出按钮
  - 首期保留提示，不输出文件

### 5.3 Tabs

- 全部
- 收入
- 支出

### 5.4 Statistics

- 累计收入
- 累计支出
- 净收支
- 记录�?
### 5.5 Table Columns

- `ID`
- 基本信息
  - 头像
  - 昵称
  - 性别
- 手机�?- 金额
- 类型
- 收支描述
- 其他信息
  - 订单编号
  - 订单金额
- 创建时间
- 操作

---

## 6. Data Model

### 6.1 Collection

新增集合：`agency_ledger_records`

### 6.2 Fields

- `ledgerRecordId`
- `agency`
  - `agencyId`
  - `name`
  - `avatar`
  - `gender`
  - `phone`
- `direction`
- `amount`
- `description`
- `sourceOrderNo`
- `sourceOrderAmount`
- `createdAt`
- `updatedAt`

### 6.3 Enums

- `direction`
  - `income`
  - `expense`

### 6.4 Indexes

- `ledgerRecordId`
- `agency.agencyId`
- `agency.name`
- `agency.phone`
- `direction`
- `sourceOrderNo`
- `createdAt`

---

## 7. API Design

### 7.1 Admin APIs

- `GET /admin/finance/agency-ledger`
- `DELETE /admin/finance/agency-ledger/:ledgerRecordId`

### 7.2 Query Parameters

- `agencyId`
- `direction`
- `createdFrom`
- `createdTo`

### 7.3 Response Shape

- `records`
- `statusTabs`
  - `status`
  - `label`
  - `count`
- `summary`
  - `totalIncome`
  - `totalExpense`
  - `netIncome`
  - `recordCount`

---

## 8. Display Rules

- 金额统一保留两位小数
- 收入金额显示 `+`
- 支出金额显示 `-`
- 空来源订单号显示 `无`
- 空订单金额显�?`0.00`
- 默认�?`createdAt` 倒序
- 删除操作要求二次确认

---

## 9. Testing Strategy

### 9.1 Frontend

- 路由和菜单注册正�?- 查询和删�?API 包装器参数正�?
### 9.2 Gateway

- 列表和删除操作能正确透传�?evaluation-service

### 9.3 Evaluation Service

- 查询筛选生�?- 汇总和标签统计正确
- 删除行为返回正确结果
