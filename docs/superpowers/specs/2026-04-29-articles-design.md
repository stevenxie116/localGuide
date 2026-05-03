# Articles Design

**Date:** 2026-04-29
**Scope:** 后台管理新增“通知管理 > 文章列表�?
**Primary Roles:** `super_admin`, `operator`

---

## 1. Goal

在“通知管理”模块下新增“文章列表”子菜单，用于维护站内文章内容。页面支持按文章标题、栏目名称和文章状态筛选，支持新增、编辑、删除和状态切换，便于运营维护帮助中心等静态内容�?
---

## 2. Recommended Approach

采用独立 `articles` 模块实现标准后台 CRUD。栏目名称先作为文章模型中的配置字段保存，通过可创建下拉选择管理，不强依赖独立栏目表�?
推荐理由�?- 可以直接满足文章列表和编辑页的完整需求，减少跨模块依�?- 后续如果“文章栏目”单独实现完成，也可以通过迁移平滑切换到栏�?id 关联
- 当前图片只要求文章列表和编辑页，先把文章内容管理主链路做完整更务�?
---

## 3. Scope

### 3.1 Included

- 通知管理新增“文章列表”子菜单
- 新增 `/notifications/articles` 路由和列表页
- 新增 `/notifications/articles/create` �?`/notifications/articles/:articleId/edit` 编辑�?- 支持按文章标题、栏目名称、文章状态筛�?- 支持新增、编辑、删除文�?- 支持显示/隐藏状态切�?- 新增文章数据模型、接口和数据库索�?- 补齐前后端定向测�?
### 3.2 Excluded

- 真正富文本编辑器集成
- 图片上传服务
- 栏目树结�?- 草稿与发布审批流�?
---

## 4. Information Architecture

通知管理模块调整为：

- 通知管理
  - 求救通知
  - 文章列表

前端路由�?- `/notifications/articles`
- `/notifications/articles/create`
- `/notifications/articles/:articleId/edit`

---

## 5. Page Design

### 5.1 List Layout

页面分为�?- 顶部查询�?- 工具�?- 列表�?- 分页�?
### 5.2 List Filters

- 文章标题
- 栏目名称
- 文章状�?  - 显示
  - 隐藏
- 查询
- 重置

### 5.3 List Toolbar

- 发布文章

### 5.4 List Columns

- `ID`
- `封面`
- `标题`
- `栏目`
- `作者`
- `浏览量`
- `状态`
- `排序`
- `发布时间`
- `操作`

### 5.5 Editor Fields

- 文章标题
- 文章栏目
- 文章简�?- 摘要
- 文章封面
- 作�?- 排序
- 初始浏览�?- 文章状�?- 文章内容

---

## 6. Data Model

### 6.1 Collection

新增集合：`articles`

### 6.2 Fields

- `articleId`
- `title`
- `categoryName`
- `introduction`
- `summary`
- `coverUrl`
- `author`
- `sort`
- `initialViewCount`
- `viewCount`
- `visible`
- `content`
- `publishedAt`
- `createdAt`
- `updatedAt`

### 6.3 Indexes

- `articleId`
- `title`
- `categoryName`
- `visible`
- `sort`
- `publishedAt`
- `createdAt`

---

## 7. API Design

### 7.1 Admin APIs

- `GET /admin/notifications/articles`
- `GET /admin/notifications/articles/:articleId`
- `POST /admin/notifications/articles`
- `PATCH /admin/notifications/articles/:articleId`
- `DELETE /admin/notifications/articles/:articleId`

### 7.2 Query Parameters

- `title`
- `categoryName`
- `visible`

### 7.3 Response Shape

- 列表接口
  - `articles`
- 详情/写接�?  - 单条 `Article`
- 删除接口
  - `{ deleted: true }`

---

## 8. Display Rules

- `visible = true` 显示蓝色开关开�?- `visible = false` 显示蓝色开关关�?- 列表封面显示缩略�?- 默认�?`publishedAt` 倒序
- 排序值越大越靠前

---

## 9. Testing Strategy

### 9.1 Frontend

- 路由和菜单注册正�?- 列表、详情、创建、更新、删�?API 包装器正�?
### 9.2 Gateway

- CRUD 操作能正确透传�?evaluation-service

### 9.3 Evaluation Service

- 查询筛选生�?- 创建、更新、删除行为正�?