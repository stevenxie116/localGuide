# Agency Management Design

**Date:** 2026-04-29
**Scope:** 后台新增“代理商管理 > 代理商列表”及代理商详情能�?
**Primary Roles:** `super_admin`, `operator`

---

## 1. Goal

在后台导航中新增一级模块“代理商管理”，其下新增子菜单“代理商列表”，用于查看、筛选、创建、编辑、禁用和删除代理商，并支持进入代理商详情页查看基本信息、登录信息、业绩信息及下级统计�?
---

## 2. Recommended Approach

采用独立 `agencies` 模块实现，而不是挂到用户管理或系统设置�?
推荐理由�?
- 代理商是独立业务实体
- 后续可扩展代理商结算、提现审核、下级关系维�?- 不污染现有用户、达人、分销商接�?- 详情页和弹窗编辑天然属于同一模块

---

## 3. Scope

### 3.1 Included

- 新增一级菜单“代理商管理�?- 新增子菜单“代理商列表�?- 支持列表筛选：代理商姓名、手机号、城市、是否禁用、合作开始时�?- 支持创建、编辑、禁用开关、删�?- 支持详情�?- 详情�?tabs：基础信息、下级达人、下级用户、下级商家、下级分销�?- 代理商数据模型与存储�?- 基础前后端测�?
### 3.2 Excluded

- 真实登录认证改密流程
- 图片上传服务接入
- 复杂城市级联数据�?- 提现打款

---

## 4. Information Architecture

新增一级菜单：

- 代理商管�?  - 代理商列�?
建议前端路由�?
- `/agencies`
- `/agencies/:agencyId`

---

## 5. Page Design

### 5.1 List Page

结构分为�?
- 顶部筛选区
- 工具�?- 下方表格�?
筛选条件：

- 代理商姓�?- 手机�?- 城市筛�?- 是否禁用
- 合作开始时间区�?
工具栏：

- 新增
- 删除

表格字段�?
- `#`
- 代理商信�?- 手机�?- 关联用户
- 待打款余�?- 代理城市
- 抽佣比例
- 总订单量
- 分销商量
- 用户�?- 达人�?- 累计收益
- 累计提现金额
- 禁用状�?- 合作开始时�?- 操作

操作�?
- 详情
- 编辑
- 海报
- 删除

### 5.2 Edit Dialog

支持字段�?
- 代理商姓�?- 代理商头�?- 手机�?- 密码
- 绑定用户
- 性别
- 服务城市
- 身份�?- 平台抽佣比例

### 5.3 Detail Page

顶部显示返回按钮和标题，主体包含�?
- 基本信息�?- tabs �?
tabs�?
- 基础信息
- 下级达人
- 下级用户
- 下级商家
- 下级分销�?
基础信息页包含：

- 登录信息
- 业绩信息
- 下级统计

其余 tabs 用分页表格展示，无数据时显示“暂无数据”�?
---

## 6. Data Model

### 6.1 Table

新增集合/表：`agencies`

### 6.2 Fields

- `agencyId`
- `name`
- `avatar`
- `phone`
- `passwordHint`
- `boundUser`
  - `userId`
  - `nickname`
  - `avatar`
  - `gender`
- `gender`
- `serviceProvince`
- `serviceCity`
- `idCardNo`
- `commissionRate`
- `pendingSettlementAmount`
- `totalOrderCount`
- `distributorCount`
- `userCount`
- `escortCount`
- `totalIncome`
- `totalWithdrawAmount`
- `disabled`
- `cooperationStartedAt`
- `registeredAt`
- `latestLoginIp`
- `latestLoginAt`
- `subordinates`
  - `escorts`
  - `users`
  - `merchants`
  - `distributors`
- `createdAt`
- `updatedAt`

### 6.3 Subordinate Structures

`subordinates.escorts[]`

- `escortId`
- `nickname`
- `gender`
- `performanceAmount`
- `orderCount`
- `commissionIncome`

`subordinates.users[]`

- `userId`
- `nickname`
- `gender`
- `consumptionOrderCount`
- `consumptionAmount`
- `registeredAt`

`subordinates.merchants[]`

- `merchantId`
- `shopName`
- `salesAmount`
- `orderCount`
- `refundAmount`
- `joinedAt`

`subordinates.distributors[]`

- `distributorId`
- `nickname`
- `gender`
- `orderCount`
- `performanceAmount`
- `commissionIncome`
- `joinedAt`

### 6.4 Indexes

- `agencyId`
- `name`
- `phone`
- `serviceCity`
- `disabled`
- `cooperationStartedAt`
- `boundUser.userId`

---

## 7. API Design

### 7.1 Admin APIs

- `GET /admin/agencies`
- `GET /admin/agencies/:agencyId`
- `POST /admin/agencies`
- `PATCH /admin/agencies/:agencyId`
- `PATCH /admin/agencies/:agencyId/status`
- `DELETE /admin/agencies/:agencyId`

### 7.2 Query Parameters

- `name`
- `phone`
- `city`
- `disabled`
- `cooperationFrom`
- `cooperationTo`

### 7.3 Service Boundary

- `apps/admin-web`
  - 路由、页面、类型、API 和前端测�?- `apps/gateway`
  - 管理端聚合接�?- `apps/evaluation-service`
  - `agencies` 模块、实体、DTO、repository、service、controller

---

## 8. Display Rules

- 手机号列表页脱敏显示
- 余额、收益、提现金额保留两位小�?- 抽佣比例显示为百分比
- 无城市时显示 `无`
- 无最近登录IP/时间时显�?`无` / `-`
- 详情页各下级列表无数据时显示“暂无数据�?
---

## 9. Testing Strategy

### 9.1 Frontend

- 路由和菜单注册正�?- 列表查询 API 参数正确
- 创建、更新、状态切换、删�?API 调用正确

### 9.2 Gateway

- 列表、详情、创建、更新、状态切换、删除请求转发正�?
### 9.3 Evaluation Service

- 列表筛选正�?- 详情返回结构正确
- 创建、更新、状态切换、删除逻辑正确
