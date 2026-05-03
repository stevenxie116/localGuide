# Merchant Ledger Design

**Date:** 2026-04-29
**Scope:** 后台管理新增“财务管�?> 商家明细�?
**Primary Roles:** `super_admin`, `operator`

---

## 1. Goal

在后台“财务管理”模块下新增“商家明细”子菜单，用于查看商家账户余额流水，支持按商家、支付方式、创建时间和收支方向筛选，帮助运营和财务核对商家入账、提现、提现驳回和余额支付订单等场景�?
---

## 2. Recommended Approach

采用独立 `merchant-ledger` 模块实现，而不是直接复用商家管理总览中的余额字段�?
推荐理由�?- 商家余额流水是独立财务口径，和商家经营概览不是一类数�?- 该页面同时包含支付方式、剩余金额和变动场景类型，单独建模更清晰
- 可以�?`agency-ledger`、`distributor-ledger`、`escort-ledger` 保持统一的查询和删除模式

---

## 3. Scope

### 3.1 Included

- 财务管理新增“商家明细”菜�?- 新增 `/finance/merchant-ledger` 路由和列表页
- 支持按商家、支付方式、创建时间筛�?- 支持“全�?/ 收入 / 支出”标签切�?- 展示累计收入、累计支出、净收支、记录数统计
- 支持删除单条商家流水
- 新增商家明细数据模型、查询接口、删除接口和数据库索�?- 补齐前后端定向测�?
### 3.2 Excluded

- Excel 导出文件
- 批量删除
- 明细编辑
- 场景跳转到具体订单详�?
---

## 4. Information Architecture

财务管理模块调整为：

- 财务管理
  - 充值记�?  - 提现账户管理
  - 退款记�?  - 平台收支
  - 达人收支明细
  - 分销商明�?  - 代理商明�?  - 商家明细

前端路由�?- `/finance/merchant-ledger`

---

## 5. Page Design

### 5.1 Layout

页面分为�?- 顶部统计卡片
- 筛选区
- 标签�?- 列表�?
### 5.2 Filters

- 商家筛�?  - 下拉选择商家
- 支付方式
  - 全部 / 余额支付 / 微信支付 / 支付宝支�?- 创建时间区间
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

- `#`
- 商户
- 手机�?- 支付方式
- 行为
- 变动金额
- 剩余金额
- 变动场景类型
- 备注描述
- 创建时间
- 操作

---

## 6. Data Model

### 6.1 Collection

新增集合：`merchant_ledger_records`

### 6.2 Fields

- `ledgerRecordId`
- `merchant`
  - `merchantId`
  - `shopName`
  - `avatar`
  - `phone`
- `paymentMethod`
- `direction`
- `amount`
- `balanceAfter`
- `sceneType`
- `remark`
- `createdAt`
- `updatedAt`

### 6.3 Enums

- `paymentMethod`
  - `balance`
  - `wechat`
  - `alipay`
- `direction`
  - `income`
  - `expense`
- `sceneType`
  - `user_order`
  - `merchant_withdrawal`

### 6.4 Indexes

- `ledgerRecordId`
- `merchant.merchantId`
- `merchant.shopName`
- `merchant.phone`
- `paymentMethod`
- `direction`
- `sceneType`
- `createdAt`

---

## 7. API Design

### 7.1 Admin APIs

- `GET /admin/finance/merchant-ledger`
- `DELETE /admin/finance/merchant-ledger/:ledgerRecordId`

### 7.2 Query Parameters

- `merchantId`
- `paymentMethod`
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
- 剩余金额统一保留两位小数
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
