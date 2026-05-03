# Article Categories Design

**Date:** 2026-04-29
**Scope:** 后台管理新增“通知管理 > 文章栏目�?
**Primary Roles:** `super_admin`, `operator`

---

## 1. Goal

在“通知管理”模块下新增“文章栏目”子菜单，用于维护站内文章栏目。页面以一级栏目管理为主，展示栏目名称、文章数、状态和排序，支持新增、编辑和删除，为“文章列表”提供稳定的栏目来源�?
---

## 2. Recommended Approach

采用独立 `article-categories` 模块实现，并将现有“文章列表”页中的栏目选择来源切换为真实栏目数据�?
推荐理由�?- 文章栏目是文章模块的配置主数据，独立管理比从文章内容中反推更稳定
- 列表中的文章数可以作为后台运营判断栏目使用情况的依据
- 与现�?`ad-categories` 模块结构相似，便于复用既�?CRUD 模式

---

## 3. Scope

### 3.1 Included

- 通知管理新增“文章栏目”子菜单
- 新增 `/notifications/article-categories` 路由和列表页
- 支持新增、编辑、删除栏�?- 展示栏目名称、文章数、状态和排序
- 文章列表与文章编辑页接入真实栏目数据�?- 新增文章栏目数据模型、接口和数据库索�?- 补齐前后端定向测�?
### 3.2 Excluded

- 多级栏目
- 栏目图标/封面
- 栏目描述
- 树形拖拽排序

---

## 4. Information Architecture

通知管理模块调整为：

- 通知管理
  - 求救通知
  - 文章栏目
  - 文章列表

前端路由�?- `/notifications/article-categories`

---

## 5. Page Design

### 5.1 Layout

页面分为�?- 顶部提示�?- 工具�?- 列表�?- 分页�?
### 5.2 Notice Banner

- 文案：用于管理网站的分类，只可添加一�?
### 5.3 Toolbar

- 新增

### 5.4 Table Columns

- `栏目名称`
- `文章数`
- `状态`
- `排序`
- `操作`

### 5.5 Dialog Fields

- 栏目名称
- 状�?- 排序

---

## 6. Data Model

### 6.1 Collection

新增集合：`article_categories`

### 6.2 Fields

- `categoryId`
- `categoryName`
- `visible`
- `sort`
- `createdAt`
- `updatedAt`

### 6.3 Derived Fields

- `articleCount`
  - 通过 `articles.categoryName` 聚合计算，不单独持久�?
### 6.4 Indexes

- `categoryId`
- `categoryName`
- `visible`
- `sort`
- `createdAt`

---

## 7. API Design

### 7.1 Admin APIs

- `GET /admin/notifications/article-categories`
- `POST /admin/notifications/article-categories`
- `PATCH /admin/notifications/article-categories/:categoryId`
- `DELETE /admin/notifications/article-categories/:categoryId`

### 7.2 Response Shape

- 列表接口
  - `categories`
- 写接�?  - 单条 `ArticleCategory`
- 删除接口
  - `{ deleted: true }`

---

## 8. Display Rules

- `visible = true` 显示蓝色开关开�?- `visible = false` 显示蓝色开关关�?- 排序值越大越靠前
- 如果栏目下仍有关联文章，则不允许删除

---

## 9. Testing Strategy

### 9.1 Frontend

- 路由和菜单注册正�?- 列表、创建、更新、删�?API 包装器正�?- 文章列表/编辑页能消费栏目数据�?
### 9.2 Gateway

- CRUD 操作能正确透传�?evaluation-service

### 9.3 Evaluation Service

- 列表返回文章�?- 更新栏目名称时联动更新文章栏目名�?- 删除被文章引用的栏目会失�?