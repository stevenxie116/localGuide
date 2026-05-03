# Distributor Management Design

**Date:** 2026-04-29
**Scope:** 后台新增“分销管理 > 分销列表”及分销商详�?编辑能力
**Primary Roles:** `super_admin`, `operator`

---

## 1. Goal

在后台导航中新增一级模块“分销管理”，其下新增子菜单“分销列表”，用于查看、筛选、创建、编辑、禁用和删除分销商，并支持进入分销商详情页查看基础信息、下级达人、下级用户，以及进入分销商操作页维护基础信息和高级奖励设置�?
---

## 2. Recommended Approach

采用独立 `distributors` 模块实现，而不是挂到用户管理、代理商管理或系统设置�?
推荐理由�?
- 分销商是独立业务实体
- 后续可扩展邀请码、奖励结算、海报投放、上下级关系维护
- 不污染现有代理商和用户接�?- 列表、详情、操作页天然属于同一模块

---

## 3. Scope

### 3.1 Included

- 新增一级菜单“分销管理�?- 新增子菜单“分销列表�?- 列表筛选：分销商搜索、代理筛选、城市筛选、是否禁用、合作开始时�?- 支持新增、编辑、删除、禁用开�?- 支持详情�?- 支持操作页：基础信息、高级设�?- 列表保留用户海报、达人海报占位操�?- 分销商数据模型与存储�?- 基础前后端测�?
### 3.2 Excluded

- 真正的图片上传与海报生成服务
- 实名校验外部接入
- 提现审批�?- 复杂省市级联数据�?
---

## 4. Information Architecture

新增一级菜单：

- 分销管理
  - 分销列表

建议前端路由�?
- `/distributors`
- `/distributors/:distributorId`
- `/distributors/:distributorId/edit`

---

## 5. Page Design

### 5.1 List Page

筛选条件：

- 分销商搜�?- 代理筛�?- 城市筛�?- 是否禁用
- 合作开始时间区�?
工具栏：

- 新增
- 删除

表格字段�?
- 分销商信�?- 姓名
- 手机�?- 绑定用户
- 余额
- 关联城市
- 上级分销�?- 所属代理商
- 禁用状�?- 总订单量
- 用户�?- 达人�?- 累计收益
- 累计提现
- 合作开始时�?- 操作

操作�?
- 详情
- 编辑
- 删除
- 用户海报
- 达人海报

### 5.2 Detail Page

包含�?
- 基础信息
- 基础信息 tab
- 下级达人 tab
- 下级用户 tab

基础信息区包含：

- 基本信息
- 登录信息
- 关联信息
- 分销统计

### 5.3 Edit Page

tab 结构�?
- 基础信息
- 高级设置

基础信息字段�?
- 绑定用户
- 头像
- 昵称
- 性别
- 生日
- 真实姓名
- 身份证号
- 手机�?- 密码
- 绑定城市
- 是否禁用
- 审核状�?
高级设置字段�?
- 直接邀请用户奖�?- 直接邀请达人奖�?- 间接邀请用户奖�?- 间接邀请达人奖�?- 直接邀请团购奖�?- 间接邀请团购奖�?- 绑定上级代理
- 绑定上级分销

---

## 6. Data Model

### 6.1 Table

新增集合/表：`distributors`

### 6.2 Fields

- `distributorId`
- `displayName`
- `realName`
- `avatar`
- `phone`
- `boundUser`
  - `userId`
  - `nickname`
  - `avatar`
  - `gender`
- `gender`
- `birthday`
- `idCardNo`
- `city`
- `province`
- `parentDistributor`
  - `distributorId`
  - `nickname`
- `agency`
  - `agencyId`
  - `name`
- `balance`
- `disabled`
- `auditStatus`
- `totalOrderCount`
- `userCount`
- `escortCount`
- `totalIncome`
- `totalWithdrawAmount`
- `cooperationStartedAt`
- `auditedAt`
- `latestLoginIp`
- `latestLoginAt`
- `rewardSettings`
  - `directUserRewardRate`
  - `directEscortRewardRate`
  - `indirectUserRewardRate`
  - `indirectEscortRewardRate`
  - `directGroupRewardRate`
  - `indirectGroupRewardRate`
- `subordinates`
  - `escorts`
  - `users`
- `createdAt`
- `updatedAt`

### 6.3 Enums

- `gender`
  - `male`
  - `female`
  - `unknown`
- `auditStatus`
  - `pending`
  - `approved`
  - `rejected`

### 6.4 Indexes

- `distributorId`
- `displayName`
- `realName`
- `phone`
- `city`
- `disabled`
- `cooperationStartedAt`
- `boundUser.userId`
- `agency.agencyId`

---

## 7. API Design

### 7.1 Admin APIs

- `GET /admin/distributors`
- `GET /admin/distributors/:distributorId`
- `POST /admin/distributors`
- `PATCH /admin/distributors/:distributorId`
- `PATCH /admin/distributors/:distributorId/status`
- `DELETE /admin/distributors/:distributorId`

### 7.2 Query Parameters

- `keyword`
- `agencyKeyword`
- `city`
- `disabled`
- `cooperationFrom`
- `cooperationTo`

### 7.3 Service Boundary

- `apps/admin-web`
  - 路由、页面、类型、API 和前端测�?- `apps/gateway`
  - 管理端聚合接�?- `apps/evaluation-service`
  - `distributors` 模块、实体、DTO、repository、service、controller

---

## 8. Display Rules

- 手机号列表页脱敏显示
- 余额、收益、提现金额保留两位小�?- 奖励比例显示为百分比
- 无城市时显示 `无`
- 无上级代�?上级分销时显�?`无`
- 无最近登录IP/时间时显�?`无`
- 下级列表无数据时显示“暂无数据�?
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
