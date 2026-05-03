# Ad Banners Design

**Date:** 2026-04-29
**Scope:** 后台管理新增“广告管�?> 广告列表�?
**Primary Roles:** `super_admin`, `operator`

---

## 1. Goal

在“广告管理”模块下新增“广告列表”子菜单，用于维护轮播广告内容。页面支持按轮播标题查询，支持新增、编辑、单条删除和批量删除，并维护广告图地址、广告类型、广告分类、绑定主题和跳转地址等配置字段�?
---

## 2. Recommended Approach

采用独立 `ad-banners` 模块实现，而不是继续把广告位内容留�?`MarketingCenterPage` 的前端内存状态里�?
推荐理由�?- 广告分类已经独立成数据模块，广告内容继续独立化可以形成明确主从关�?- 广告列表字段更复杂，包含图片、分类、主题、跳转类型和显示状态，适合单独表结�?- 便于后续扩展广告投放日志、排序、上下线和端�?端外跳转策略

---

## 3. Scope

### 3.1 Included

- 广告管理新增“广告列表”子菜单
- 新增 `/ads/list` 路由和列表页
- 支持按轮播标题查�?- 支持新增、编辑、单条删除、批量删�?- 支持广告分类下拉选择
- 支持广告图地址预览
- 新增广告列表数据模型、接口和数据库索�?- 补齐前后端定向测�?
### 3.2 Excluded

- 图片上传服务
- 广告排序拖拽
- 广告上下线时间控�?- 绑定主题的独立主题管理模�?
---

## 4. Information Architecture

广告管理模块调整为：

- 广告管理
  - 广告分类
  - 广告列表

前端路由�?- `/ads/list`

---

## 5. Page Design

### 5.1 Layout

页面分为�?- 顶部查询�?- 工具�?- 列表�?- 分页�?
### 5.2 Filters

- 轮播标题
  - 输入框，支持模糊查询
- 查询
- 重置

### 5.3 Toolbar

- 新增
- 删除

### 5.4 Table Columns

- 选择�?- `轮播标题`
- `轮播图地址`
- `是否显示`
- `轮播分类`
- `操作`

### 5.5 Dialog Fields

- 轮播标题
- 轮播图地址
- 是否显示
- 广告类型
  - 页内跳转
  - 外部小程序跳�?  - 页内 tab 跳转
- 轮播分类
- 绑定主题
- 跳转页地址

---

## 6. Data Model

### 6.1 Collection

新增集合：`ad_banners`

### 6.2 Fields

- `bannerId`
- `title`
- `imageUrl`
- `visible`
- `adType`
- `category`
  - `categoryId`
  - `categoryName`
- `boundTopicName`
- `jumpUrl`
- `createdAt`
- `updatedAt`

### 6.3 Enums

- `adType`
  - `internal_page`
  - `external_mini_program`
  - `internal_tab`

### 6.4 Indexes

- `bannerId`
- `title`
- `visible`
- `adType`
- `category.categoryId`
- `category.categoryName`
- `createdAt`

---

## 7. API Design

### 7.1 Admin APIs

- `GET /admin/ads/banners`
- `POST /admin/ads/banners`
- `PATCH /admin/ads/banners/:bannerId`
- `DELETE /admin/ads/banners/:bannerId`

### 7.2 Query Parameters

- `title`

### 7.3 Response Shape

- 列表接口
  - `banners`
- 写接�?  - 单条 `AdBanner`
- 删除接口
  - `{ deleted: true }`

---

## 8. Display Rules

- `visible = true` 显示绿色“显示”标�?- `visible = false` 显示灰色“隐藏”标�?- 广告图地址列表中展示缩略图
- 默认�?`createdAt` 倒序
- 批量删除要求先勾�?- 删除操作需要二次确�?
---

## 9. Testing Strategy

### 9.1 Frontend

- 路由和菜单注册正�?- 列表、创建、更新、删�?API 包装器正�?
### 9.2 Gateway

- CRUD 操作能正确透传�?evaluation-service

### 9.3 Evaluation Service

- 查询筛选生�?- 创建、更新、删除行为正�?