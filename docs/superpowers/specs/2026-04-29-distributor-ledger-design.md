# Distributor Ledger Design

**Date:** 2026-04-29
**Scope:** 后台管理新增“财务管�?> 分销商明细�?
**Primary Roles:** `super_admin`, `operator`

---

## 1. Goal

在后台“财务管理”模块下新增“分销商明细”子菜单，用于查看分销商账户收支流水，重点呈现邀请分佣、下级分佣、提现扣减、人工调账等变动记录。页面以列表查询为主，支持按分销商和创建时间筛选，并通过“全�?/ 收入 / 支出”标签和汇总统计帮助运营快速核账�?
---

## 2. Recommended Approach

采用独立 `distributor-ledger` 模块实现，而不是直接复用分销商列表中的收入字段�?
推荐理由�?- 财务流水与分销商基础资料职责不同，独立模块更利于后续对账
- 列表、统计卡和删除操作可以围绕单一数据表设�?- �?`platform-ledger`、`escort-ledger` 保持一致，前后端更容易维护

---

## 3. Scope

### 3.1 Included

- 财务管理新增“分销商明细”菜�?- 新增 `/finance/distributor-ledger` 路由和列表页
- 支持按分销商、创建时间筛�?- 支持“全�?/ 收入 / 支出”标签切�?- 展示累计收入、累计支出、净收支、记录数统计
- 支持删除单条分销商流�?- 新增分销商明细数据模型、查询接口、删除接口和数据库索�?- 补齐前后端定向测�?
### 3.2 Excluded

- Excel 导出
- 明细编辑
- 批量删除
- 来源订单详情页跳�?
---

## 4. Information Architecture

财务管理模块调整为：

- 财务管理
  - 充值记�?  - 提现账户管理
  - 退款记�?  - 平台收支
  - 达人收支明细
  - 分销商明�?
前端路由�?- `/finance/distributor-ledger`

---

## 5. Page Design

### 5.1 Layout

页面分为�?- 顶部统计卡片
- 筛选区
- 标签�?- 列表�?
### 5.2 Filters

- 分销筛�?  - 采用下拉选择分销�?- 创建时间区间
- 查询
- 重置
- 导出按钮
  - 首期保留占位交互，不输出文件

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

- `#`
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

新增集合：`distributor_ledger_records`

### 6.2 Fields

- `ledgerRecordId`
- `distributor`
  - `distributorId`
  - `nickname`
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
- `distributor.distributorId`
- `distributor.nickname`
- `distributor.phone`
- `direction`
- `sourceOrderNo`
- `createdAt`

---

## 7. API Design

### 7.1 Admin APIs

- `GET /admin/finance/distributor-ledger`
- `DELETE /admin/finance/distributor-ledger/:ledgerRecordId`

### 7.2 Query Parameters

- `distributorId`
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
