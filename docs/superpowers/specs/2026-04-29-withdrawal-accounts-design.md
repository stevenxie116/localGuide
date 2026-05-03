# Withdrawal Accounts Design

**Date:** 2026-04-29
**Scope:** 后台新增“财务管�?> 提现账户管理”能�?
**Primary Roles:** `super_admin`, `operator`

---

## 1. Goal

在后台“财务管理”模块下新增子菜单“提现账户管理”，用于查看和维护用户、达人、商家、分销商等角色绑定的提现账户信息，并支持按账户类型、收款账户账号、手机号筛选以及编辑、删除�?
---

## 2. Recommended Approach

采用独立 `withdrawal-accounts` 模块实现，而不是把提现账户混在提现申请或用户详情中�?
推荐理由�?
- 提现账户是账户基础资料，不是提现交易记�?- 后续可以独立扩展默认账户、审核、风控校�?- 不污染“提现申请”与“用户主档”接�?- 当前后台已有列表型管理模块模式，可直接复�?
---

## 3. Scope

### 3.1 Included

- 财务管理下新增“提现账户管理�?- 新增 `/finance/withdrawal-accounts` 路由和页�?- 支持按账户类型、收款账户账号、手机号查询
- 支持删除
- 支持编辑弹窗
- 提现账户数据模型与存储表
- 基础前后端测�?
### 3.2 Excluded

- 账户审核�?- 默认账户切换
- 批量导入
- 图片上传

---

## 4. Information Architecture

财务管理模块调整为：

- 财务管理
  - 充值记�?  - 提现账户管理

建议前端路由�?
- `/finance/recharge-records`
- `/finance/withdrawal-accounts`

---

## 5. Page Design

### 5.1 List Page

筛选条件：

- 账号类型
- 收款账户账号
- 手机�?
工具栏：

- 删除

表格字段�?
- `#`
- 绑定�?- 角色
- 账号类型
- 收款账户/账号
- 姓名
- 手机�?- 身份证号
- 银行名称
- 开户支�?- 更新时间
- 操作

操作�?
- 编辑
- 删除

### 5.2 Edit Dialog

字段�?
- 角色
- 绑定�?- 账号类型
- 收款账户/账号
- 姓名
- 银行名称
- 开户支�?- 收款�?- 手机�?- 身份证号

---

## 6. Data Model

### 6.1 Table

新增集合/表：`withdrawal_accounts`

### 6.2 Fields

- `withdrawalAccountId`
- `owner`
  - `ownerId`
  - `nickname`
  - `avatar`
  - `gender`
- `role`
- `accountType`
- `accountNo`
- `accountName`
- `bankName`
- `bankBranch`
- `qrCodeUrl`
- `phone`
- `idCardNo`
- `updatedAt`
- `createdAt`

### 6.3 Enums

- `role`
  - `user`
  - `escort`
  - `merchant`
  - `distributor`
- `accountType`
  - `wechat`
  - `alipay`
  - `bank_card`

### 6.4 Indexes

- `withdrawalAccountId`
- `role`
- `accountType`
- `accountNo`
- `phone`
- `owner.ownerId`
- `updatedAt`

---

## 7. API Design

### 7.1 Admin APIs

- `GET /admin/finance/withdrawal-accounts`
- `PATCH /admin/finance/withdrawal-accounts/:withdrawalAccountId`
- `DELETE /admin/finance/withdrawal-accounts/:withdrawalAccountId`

### 7.2 Query Parameters

- `accountType`
- `accountNo`
- `phone`

### 7.3 Service Boundary

- `apps/admin-web`
  - 路由、页面、类型、API 和前端测�?- `apps/gateway`
  - 管理端聚合接�?- `apps/evaluation-service`
  - `withdrawal-accounts` 模块、实体、DTO、repository、service、controller

---

## 8. Display Rules

- 银行名称、开户支行、身份证号为空时显示 `无`
- 收款码为空时不单独渲染图�?- 头像为空时显示昵称首字占�?- 默认�?`updatedAt` 倒序

---

## 9. Testing Strategy

### 9.1 Frontend

- 路由和菜单注册正�?- 列表查询 API 参数正确
- 更新、删�?API 调用正确

### 9.2 Gateway

- 查询、更新、删除请求转发正�?
### 9.3 Evaluation Service

- 列表筛选正�?- 更新、删除逻辑正确
