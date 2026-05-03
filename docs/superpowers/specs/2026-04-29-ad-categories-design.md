# Ad Categories Design

**Date:** 2026-04-29
**Scope:** 后台管理新增“广告管�?> 广告分类�?
**Primary Roles:** `super_admin`, `operator`

---

## 1. Goal

在后台导航中新增“广告管理”功能模块，并在其下新增“广告分类”子菜单，用于维护广告轮播分类。页面以列表管理为主，支持按轮播分类名称查询，支持新增、编辑、单条删除和批量删除，方便运营配置商家、约搭和用户端首页等广告位分类�?
---

## 2. Recommended Approach

采用独立 `ad-categories` 模块实现标准后台 CRUD，而不是将广告分类硬编码到前端或配置文件中�?
推荐理由�?- 广告位分类属于后台配置数据，天然适合独立表和 CRUD 管理
- 后续广告内容、广告位投放关系都可以直接引用分�?id
- 结构和仓库内 `service-review-tags` 这类配置型模块一致，维护成本�?
---

## 3. Scope

### 3.1 Included

- 导航新增“广告管理”一级菜�?- 新增“广告分类”二级菜�?- 新增 `/ads/categories` 路由和列表页
- 支持按轮播分类名称查�?- 支持新增、编辑、单条删除、批量删�?- 支持显示/隐藏状态展�?- 新增广告分类数据模型、接口和数据库索�?- 补齐前后端定向测�?
### 3.2 Excluded

- 广告内容管理
- 广告投放管理
- 图片上传
- 排序拖拽

---

## 4. Information Architecture

后台导航新增�?
- 广告管理
  - 广告分类

前端路由�?- `/ads/categories`

---

## 5. Page Design

### 5.1 Layout

页面分为�?- 顶部查询�?- 工具�?- 列表�?- 分页�?
### 5.2 Filters

- 轮播分类
  - 输入框，支持模糊查询
- 查询
- 重置

### 5.3 Toolbar

- 新增
- 删除

### 5.4 Table Columns

- 选择�?- `轮播分类`
- `轮播位置`
- `是否显示`
- `操作`

### 5.5 Dialog Fields

- 轮播分类
- 轮播位置
- 是否显示

---

## 6. Data Model

### 6.1 Collection

新增集合：`ad_categories`

### 6.2 Fields

- `categoryId`
- `categoryName`
- `positionName`
- `visible`
- `createdAt`
- `updatedAt`

### 6.3 Indexes

- `categoryId`
- `categoryName`
- `positionName`
- `visible`
- `createdAt`

---

## 7. API Design

### 7.1 Admin APIs

- `GET /admin/ads/categories`
- `POST /admin/ads/categories`
- `PATCH /admin/ads/categories/:categoryId`
- `DELETE /admin/ads/categories/:categoryId`

### 7.2 Query Parameters

- `categoryName`

### 7.3 Response Shape

- 列表接口
  - `categories`
- 写接�?  - 单条 `AdCategory`
- 删除接口
  - `{ deleted: true }`

---

## 8. Display Rules

- `visible = true` 显示绿色“显示”标�?- `visible = false` 显示灰色“隐藏”标�?- 默认�?`createdAt` 倒序
- 批量删除要求先勾�?- 删除操作需要二次确�?
---

## 9. Testing Strategy

### 9.1 Frontend

- 路由和菜单注册正�?- 列表、创建、更新、删�?API 包装器正�?
### 9.2 Gateway

- CRUD 操作能正确透传�?evaluation-service

### 9.3 Evaluation Service

- 查询筛选生�?- 创建、更新、删除行为正�?