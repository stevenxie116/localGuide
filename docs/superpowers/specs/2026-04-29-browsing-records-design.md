# Browsing Records Design

**Date:** 2026-04-29
**Scope:** 后台新增“动态管�?> 浏览记录”管理能�?
**Primary Roles:** `super_admin`, `operator`

---

## 1. Goal

在后台“动态管理”模块下新增子菜单“浏览记录”，用于查看用户对动态内容的浏览记录，并支持按用户检索、单条删除和批量删除�?
---

## 2. Recommended Approach

采用独立 `browsing-records` 模块实现，而不是把浏览记录塞进 `dynamic-posts` 主查询接口�?
推荐理由�?
- 浏览记录是行为数据，不是动态内容本�?- 后续可以独立扩展停留时长、来源、设备、浏览路�?- 不会污染动态列表接口和主数据模�?- 与当前后台已实现的“记录类”模块结构一�?
---

## 3. Scope

### 3.1 Included

- 动态管理下新增“浏览记录�?- 新增 `/dynamics/browsing-records` 路由和页�?- 支持按用户昵�?手机号检�?- 支持单条删除
- 支持批量删除
- 新增浏览记录数据模型与存储表
- 基础前后端测�?
### 3.2 Excluded

- 动态详情页
- 用户画像统计
- 浏览来源分析
- 导出

---

## 4. Page Design

### 4.1 Layout

页面遵循现有后台列表页样式，结构分为三块�?
- 顶部筛选区
- 工具�?- 下方表格�?
### 4.2 Filters

- 用户

操作按钮�?
- 查询
- 重置

筛选语义：

- 用户：按昵称或手机号模糊匹配

### 4.3 Toolbar

- 删除

### 4.4 Table Columns

- 选择�?- `#`
- 用户
- 动�?- 浏览时间（最新）
- 首次查看
- 操作

列说明：

- 用户：头像、昵�?- 动态：文本内容 + 图片或视频封�?- 浏览时间（最新）：最近一次浏览时�?- 首次查看：首次浏览时�?- 操作：删�?
---

## 5. Data Model

### 5.1 Table

新增集合/表：`browsing_records`

### 5.2 Fields

- `browseRecordId`
- `user`
  - `userId`
  - `nickname`
  - `avatar`
  - `phone`
- `post`
  - `postId`
  - `content`
  - `coverUrl`
  - `mediaUrl`
  - `dynamicType`
- `latestViewedAt`
- `firstViewedAt`
- `createdAt`
- `updatedAt`

### 5.3 Indexes

- `browseRecordId`
- `user.userId`
- `user.nickname`
- `user.phone`
- `post.postId`
- `latestViewedAt`

---

## 6. API Design

### 6.1 Admin APIs

- `GET /admin/dynamics/browsing-records`
- `DELETE /admin/dynamics/browsing-records/:browseRecordId`

### 6.2 Query Parameters

- `userKeyword`

### 6.3 Service Boundary

- `apps/admin-web`
  - 路由、页面、类型、API 和前端测�?- `apps/gateway`
  - 管理端聚合接�?- `apps/evaluation-service`
  - `browsing-records` 模块、实体、DTO、repository、service、controller

---

## 7. Display Rules

- 动态内容为空时显示 `无内容`
- 媒体为空时使用占位块
- 最新浏览时间和首次查看为空时显�?`无`
- 用户头像为空时显示昵称首字占�?
---

## 8. Testing Strategy

### 8.1 Frontend

- 路由和菜单注册正�?- API 参数和删除调用正�?
### 8.2 Gateway

- 查询和删除请求转发正�?
### 8.3 Evaluation Service

- 用户关键词筛选正�?- 删除行为正确
- 默认�?`latestViewedAt` 倒序
