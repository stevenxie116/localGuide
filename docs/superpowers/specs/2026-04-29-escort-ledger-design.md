# Escort Ledger Design

**Date:** 2026-04-29
**Scope:** 后台管理新增“财务管�?> 达人收支明细�?
**Primary Roles:** `super_admin`, `operator`

---

## 1. Goal

在后台“财务管理”模块下新增“达人收支明细”子菜单，用于集中查看达人账户余额变动流水。页面以列表查询为主，支持按达人、变动方向、变动类型、来源单号和记录时间筛选，并展示基础统计数据，方便运营和财务核对达人佣金、打赏、提现、处罚和人工调账等收支记录�?
---

## 2. Recommended Approach

采用独立 `escort-ledger` 模块实现，而不是从订单、打赏、提现等多个模块实时拼装流水�?
推荐理由�?- 达人收支是稳定的财务口径数据，独立表结构更适合后续扩展和对�?- 列表查询、统计卡片、状态标签都可以复用统一接口返回
- 未来如果增加导出、详情弹层、来源跳转，不需要再跨多个模块聚�?
---

## 3. Scope

### 3.1 Included

- 财务管理新增“达人收支明细”菜�?- 新增 `/finance/escort-ledger` 路由和列表页
- 支持按达人关键词、变动方向、变动类型、来源单号、记录时间筛�?- 支持“全�?/ 收入 / 支出”标签切�?- 展示累计收入、累计支出、净收支、变动笔数统�?- 新增达人收支流水数据模型、查询接口和数据库索�?- 补齐前后端定向测�?
### 3.2 Excluded

- 导出文件
- 单条流水详情�?- 来源单据跳转联动
- 手工新增或编辑流�?
---

## 4. Information Architecture

财务管理模块调整为：

- 财务管理
  - 充值记�?  - 提现账户管理
  - 退款记�?  - 平台收支
  - 达人收支明细

前端路由�?- `/finance/escort-ledger`

---

## 5. Page Design

### 5.1 Layout

页面分为四个区域�?- 顶部提示横幅
- 统计卡片�?- 筛选区
- 列表�?
### 5.2 Statistics

- 累计收入
- 累计支出
- 净收支
- 变动笔数

### 5.3 Filters

- 达人筛�?  - 支持昵称 / 手机号模糊查�?- 变动方向
  - 全部 / 收入 / 支出
- 变动类型
  - 佣金收入 / 打赏收入 / 提现扣减 / 处罚扣减 / 人工调账 / 退款返�?- 来源单号
- 记录时间区间

操作按钮�?- 查询
- 重置

### 5.4 Tabs

- 全部
- 收入
- 支出

### 5.5 Table Columns

- `#`
- 达人信息
- 手机号码
- 变动方向
- 变动类型
- 变动金额
- 余额结余
- 来源单号
- 变动说明
- 记录时间

---

## 6. Data Model

### 6.1 Collection

新增集合：`escort_ledger_records`

### 6.2 Fields

- `ledgerRecordId`
- `escort`
  - `escortId`
  - `nickname`
  - `avatar`
  - `gender`
  - `phone`
  - `level`
- `direction`
- `changeType`
- `changeAmount`
- `balanceAfter`
- `sourceOrderNo`
- `description`
- `recordedAt`
- `createdAt`
- `updatedAt`

### 6.3 Enums

- `direction`
  - `income`
  - `expense`
- `changeType`
  - `commission`
  - `reward`
  - `withdrawal`
  - `penalty`
  - `adjustment`
  - `refund`

### 6.4 Indexes

- `ledgerRecordId`
- `escort.escortId`
- `escort.nickname`
- `escort.phone`
- `direction`
- `changeType`
- `sourceOrderNo`
- `recordedAt`

---

## 7. API Design

### 7.1 Admin APIs

- `GET /admin/finance/escort-ledger`

### 7.2 Query Parameters

- `escortKeyword`
- `direction`
- `changeType`
- `sourceOrderNo`
- `recordedFrom`
- `recordedTo`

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
- 收入显示 `+`
- 支出显示 `-`
- 空来源单号显�?`无`
- 默认�?`recordedAt` 倒序
- 变动方向使用标签区分

---

## 9. Testing Strategy

### 9.1 Frontend

- 路由和菜单注册正�?- API 包装器查询参数正�?- 页面可以消费统计、标签和列表结构

### 9.2 Gateway

- 查询参数能正确透传�?evaluation-service

### 9.3 Evaluation Service

- 关键筛选条件生�?- 统计卡和状态标签计算正�?