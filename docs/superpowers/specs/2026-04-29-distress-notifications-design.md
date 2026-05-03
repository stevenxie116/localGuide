# Distress Notifications Design

**Date:** 2026-04-29
**Scope:** 后台管理新增“通知管理 > 求救通知�?
**Primary Roles:** `super_admin`, `operator`

---

## 1. Goal

在后台导航中新增“通知管理”模块，并在其下新增“求救通知”子菜单，用于查看达人发起的求救通知。页面按“未�?/ 已读”状态切换展示，运营人员可以快速查看达人信息、位置、经纬度和求救消息，并执行“阅读”操作把通知标记为已读�?
---

## 2. Recommended Approach

采用独立 `distress-notifications` 模块实现，而不是把求救通知混进通用营销或审核消息流里�?
推荐理由�?- 求救通知是高优先级安全类消息，数据结构和运营动作都与普通通知不同
- 需要明确的已读状态、推送时间和地理位置信息
- 后续如果增加批量已读、告警升级或定位联动，独立模块更易扩�?
---

## 3. Scope

### 3.1 Included

- 新增“通知管理”一级导�?- 新增“求救通知”二级菜�?- 新增 `/notifications/distress-alerts` 路由和列表页
- 支持“未�?/ 已读”状态切�?- 支持标记单条通知为已�?- 展示达人信息、达人姓名、电话、位置、经纬度、求救消息、阅读状态和推送时�?- 新增求救通知数据模型、列表接口、已读接口和数据库索�?- 补齐前后端定向测�?
### 3.2 Excluded

- 批量已读
- 删除通知
- 地图定位联动
- 求救通知来源业务写入�?
---

## 4. Information Architecture

后台导航新增�?
- 通知管理
  - 求救通知

前端路由�?- `/notifications/distress-alerts`

---

## 5. Page Design

### 5.1 Layout

页面分为�?- 状态标签区
- 列表�?
### 5.2 Filters

- 状态标�?  - 未读
  - 已读

### 5.3 Table Columns

- 选择�?- `#`
- `达人信息`
  - 头像
  - 昵称
  - 性别/年龄
- `达人姓名`
- `达人电话`
- `位置`
- `经纬度`
- `求救信息`
- `是否阅读`
- `推送时间`
- `操作`

### 5.4 Row Operation

- `阅读`
  - 仅在未读状态下展示为可操作
  - 已读状态下显示“已读�?
---

## 6. Data Model

### 6.1 Collection

新增集合：`distress_notifications`

### 6.2 Fields

- `notificationId`
- `escort`
  - `escortId`
  - `nickname`
  - `avatar`
  - `gender`
  - `age`
  - `phone`
  - `realName`
- `locationText`
- `longitude`
- `latitude`
- `distressMessage`
- `readStatus`
- `pushedAt`
- `readAt`
- `createdAt`
- `updatedAt`

### 6.3 Enums

- `readStatus`
  - `unread`
  - `read`

### 6.4 Indexes

- `notificationId`
- `readStatus`
- `pushedAt`
- `escort.escortId`
- `escort.nickname`
- `escort.realName`
- `escort.phone`

---

## 7. API Design

### 7.1 Admin APIs

- `GET /admin/notifications/distress-alerts`
- `PATCH /admin/notifications/distress-alerts/:notificationId/read`

### 7.2 Query Parameters

- `readStatus`

### 7.3 Response Shape

- 列表接口
  - `records`
  - `statusTabs`
- 已读接口
  - 单条 `DistressNotification`

---

## 8. Display Rules

- `readStatus = unread` 显示红色“未读”标�?- `readStatus = read` 显示绿色“已读”标�?- 经纬度按 `longitude / latitude` 字符串展�?- 未读列表默认�?`pushedAt` 倒序
- 点击“阅读”后立即变为已读并刷新列�?
---

## 9. Testing Strategy

### 9.1 Frontend

- 路由和菜单注册正�?- 列表和已�?API 包装器参数正�?
### 9.2 Gateway

- 列表和已读操作能正确透传�?evaluation-service

### 9.3 Evaluation Service

- 状态筛选生�?- 已读操作会更新状态和时间
