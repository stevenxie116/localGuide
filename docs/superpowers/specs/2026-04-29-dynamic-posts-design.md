# Dynamic Posts Design

**Date:** 2026-04-29
**Scope:** 后台新增“动态管�?> 动态列表”管理能�?
**Primary Roles:** `super_admin`, `operator`

---

## 1. Goal

在后台导航中新增一级模块“动态管理”，其下新增子菜单“动态列表”，用于查看和管理达人发布的动态内容。页面支持按动态类型和动态数据类型筛选，支持审核状态切换、推荐开关、虚拟动态新增和删除�?
---

## 2. Recommended Approach

采用独立 `dynamic-posts` 模块实现，而不是挂到订单中心或营销模块�?
推荐理由�?
- 语义边界清晰，属于内容运营而不是订单履�?- 后续可扩展评论管理、举报处理、内容详情、推荐位配置
- 不污染现有订单和营销接口
- 当前项目已有“记录类后台模块”模式，可直接复�?
---

## 3. Scope

### 3.1 Included

- 新增一级菜单“动态管理�?- 新增子菜单“动态列表�?- 新增动态列表查询页
- 支持审核状�?tabs
- 支持新增虚拟动�?- 支持单条/批量删除
- 支持推荐开�?- 支持审核通过/驳回
- 动态数据模型与存储�?- 基础前后端测�?
### 3.2 Excluded

- 评论管理详情�?- 动态编辑页
- 举报流转
- 富文本编辑器
- 真实业务发动态写入链�?
---

## 4. Information Architecture

新增一级菜单分组：

- 动态管�?  - 动态列�?
建议前端路由�?
- `/dynamics/posts`

---

## 5. Page Design

### 5.1 Layout

页面遵循现有后台列表页样式，结构分为三块�?
- 顶部筛选区
- 工具栏与状�?tabs
- 下方表格�?
### 5.2 Filters

筛选条件：

- 动态类�?- 动态数据类�?
操作按钮�?
- 查询
- 重置

### 5.3 Toolbar

- `+ 添加虚拟动态`
- `删除`

### 5.4 Tabs

- 全部
- 待审�?- 已通过
- 已驳�?
### 5.5 Table Columns

- 选择�?- `#`
- 达人
- 内容
- 纬度
- 经度
- 地址
- 浏览�?- 点赞�?- 是否推荐
- 动态数据类�?- 审核状�?- 动态类�?- 操作

列说明：

- 达人：头像、昵称、性别、年�?- 内容：文�?+ 单图或视频封�?- 点赞数：可编辑数值输�?- 是否推荐：开�?- 操作：审核、评论、删�?
---

## 6. Data Model

### 6.1 Table

新增集合/表：`dynamic_posts`

### 6.2 Fields

- `postId`
- `author`
  - `escortId`
  - `nickname`
  - `avatar`
  - `gender`
  - `age`
- `content`
- `mediaUrl`
- `coverUrl`
- `longitude`
- `latitude`
- `address`
- `viewCount`
- `likeCount`
- `recommended`
- `dataType`
- `auditStatus`
- `dynamicType`
- `virtual`
- `rejectReason`
- `createdAt`
- `updatedAt`

### 6.3 Enums

- `dynamicType`
  - `video`
  - `image_text`
- `dataType`
  - `live`
  - `daily`
- `auditStatus`
  - `pending`
  - `approved`
  - `rejected`

### 6.4 Indexes

- `postId`
- `auditStatus`
- `dynamicType`
- `dataType`
- `recommended`
- `createdAt`
- `author.nickname`

---

## 7. API Design

### 7.1 Admin APIs

- `GET /admin/dynamics/posts`
- `POST /admin/dynamics/posts/virtual`
- `PATCH /admin/dynamics/posts/:postId/audit`
- `PATCH /admin/dynamics/posts/:postId/recommend`
- `DELETE /admin/dynamics/posts/:postId`

### 7.2 Query Parameters

- `dynamicType`
- `dataType`
- `auditStatus`

### 7.3 Service Boundary

- `apps/admin-web`
  - 路由、页面、类型、API 和前端测�?- `apps/gateway`
  - 管理端聚合接�?- `apps/evaluation-service`
  - `dynamic-posts` 模块、实体、DTO、repository、service、controller

将模块放�?`evaluation-service`，原因是当前该服务已承载多个后台管理内容/记录型模块，增量成本最低�?
---

## 8. Display Rules

- 浏览数和点赞数显示为整数
- 无封面时用占位块
- 审核状态用标签显示
- 动态类型用标签显示
- 数据类型用标签显�?- 评论按钮首期作为占位交互，不展开评论管理

---

## 9. Testing Strategy

### 9.1 Frontend

- 路由和菜单注册正�?- API 参数传递正�?- 新增、审核、推荐、删�?API 调用正确

### 9.2 Gateway

- 列表查询参数转发正确
- 创建、审核、推荐、删除动作转发正�?
### 9.3 Evaluation Service

- 查询筛选和 tabs 统计正确
- 创建虚拟动态成�?- 审核和推荐更新成�?- 删除成功

---

## 10. Implementation Notes

为了在不引入过多复杂度的情况下贴近截图，本次实现会把“评论”操作保留为页面按钮，但不接真实评论管理流，使用提示型交互占位�?