# System Notices Design

**Date:** 2026-04-29
**Scope:** 后台管理新增“广告管�?> 系统公告�?
**Primary Roles:** `super_admin`, `operator`

---

## 1. Goal

在“广告管理”模块下新增“系统公告”子菜单，用于维护站内公告内容。页面支持按通知标题查询，支持新增、编辑、单条删除和批量删除，维护公告图片、跳转地址、显示状态及开�?结束显示时间�?
---

## 2. Recommended Approach

采用独立 `system-notices` 模块实现标准后台 CRUD，而不是继续把公告类信息混入广告列表或营销模块�?
推荐理由�?- 系统公告与轮播广告都属于投放配置，但字段与业务含义不�?- 公告有独立的时间窗和展示逻辑，分模块更清�?- 结构�?`ad-banners` 接近，易于复用既有模�?
---

## 3. Scope

### 3.1 Included

- 广告管理新增“系统公告”子菜单
- 新增 `/ads/system-notices` 路由和列表页
- 支持按通知标题查询
- 支持新增、编辑、单条删除、批量删�?- 支持公告图片地址预览
- 支持显示状态和开�?结束显示时间配置
- 新增系统公告数据模型、接口和数据库索�?- 补齐前后端定向测�?
### 3.2 Excluded

- 图片上传服务
- 富文本公告正�?- 置顶和排�?- 推送到外部渠道

---

## 4. Information Architecture

广告管理模块调整为：

- 广告管理
  - 广告分类
  - 广告列表
  - 系统公告

前端路由�?- `/ads/system-notices`

---

## 5. Page Design

### 5.1 Layout

页面分为�?- 顶部查询�?- 工具�?- 列表�?- 分页�?
### 5.2 Filters

- 通知标题
- 查询
- 重置

### 5.3 Toolbar

- 新增
- 删除

### 5.4 Table Columns

- 选择�?- `通知标题`
- `公告图片`
- `跳转地址`
- `显示状态`
- `开始显示时间`
- `结束显示时间`
- `操作`

### 5.5 Dialog Fields

- 通知标题
- 公告图片
- 跳转地址
- 显示状�?- 开始时�?- 结束时间

---

## 6. Data Model

### 6.1 Collection

新增集合：`system_notices`

### 6.2 Fields

- `noticeId`
- `title`
- `imageUrl`
- `jumpUrl`
- `visible`
- `startAt`
- `endAt`
- `createdAt`
- `updatedAt`

### 6.3 Indexes

- `noticeId`
- `title`
- `visible`
- `startAt`
- `endAt`
- `createdAt`

---

## 7. API Design

### 7.1 Admin APIs

- `GET /admin/ads/system-notices`
- `POST /admin/ads/system-notices`
- `PATCH /admin/ads/system-notices/:noticeId`
- `DELETE /admin/ads/system-notices/:noticeId`

### 7.2 Query Parameters

- `title`

### 7.3 Response Shape

- 列表接口
  - `notices`
- 写接�?  - 单条 `SystemNotice`
- 删除接口
  - `{ deleted: true }`

---

## 8. Display Rules

- `visible = true` 显示蓝色“显示”单�?- `visible = false` 显示灰色“隐藏”单�?- 列表公告图片展示缩略�?- 默认�?`createdAt` 倒序
- 批量删除要求先勾�?
---

## 9. Testing Strategy

### 9.1 Frontend

- 路由和菜单注册正�?- 列表、创建、更新、删�?API 包装器正�?
### 9.2 Gateway

- CRUD 操作能正确透传�?evaluation-service

### 9.3 Evaluation Service

- 查询筛选生�?- 创建、更新、删除行为正�?