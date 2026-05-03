# Itinerary Records Design

**Date:** 2026-04-29
**Scope:** 后台订单中心新增“行程记录”列表查询能�?
**Primary Roles:** `super_admin`, `operator`

---

## 1. Goal

在后台管理系统“订单中心”下新增子菜单“行程记录”，提供一页式列表查询能力，支持运营人员按订单编号和达人筛选行程记录，并查看用户目的地、达人地址、车费、里程以及履约时间节点�?
本次目标是补齐后台对行程过程数据的运营查询闭环，不包含轨迹录入、编辑、删除、审核和导出�?
---

## 2. Recommended Approach

采用独立 `itinerary-records` 模块实现，而不是把行程信息混进现有 `orders` 主查询�?
推荐理由�?
- 语义边界清晰
- 与“订单报备”“催单记录”“打赏记录”“服务评价”保持同类结�?- 后续扩展详情、轨迹点、地图回放、导出时成本更低
- 不污染现有订单查询接口和类型定义

---

## 3. User Value

行程记录属于订单履约过程中的时序型记录。运营后台需要独立查看这类记录，用于判断接单、出发、到达和开始服务的时间链路，辅助定位服务超时、地址异常和车费问题�?
后台可以完成以下工作�?
- 查询某个订单的履约行程信�?- 查看某个达人的接单与到达效率
- 对比用户目的地与达人出发地址
- 辅助分析里程和车费是否合�?
---

## 4. Scope

### 4.1 Included

- 后台菜单新增“行程记录�?- 新增 `/orders/itinerary-records` 路由和页�?- 新增行程记录列表查询接口
- 新增行程记录数据模型与存储表
- 支持基础前后端测�?
### 4.2 Excluded

- 新增轨迹点录入入�?- 编辑、删除行程记�?- 地图轨迹回放
- 审核�?- 导出
- 详情弹窗或详情页

---

## 5. Information Architecture

本次扩展“订单中心”分组，建议菜单结构如下�?
- 服务订单
- 活动订单
- 服务评价
- 服务评价标签
- 打赏记录
- 催单记录
- 行程记录

“行程记录”与其它订单中心运营记录同级�?
---

## 6. Page Design

### 6.1 Layout

页面遵循现有后台列表页样式，结构分为两块�?
- 顶部筛选区
- 下方表格�?
排版以用户提供截图为准，保持与现�?Element Plus 列表页一致的留白和视觉节奏�?
### 6.2 Filters

筛选条件如下：

- 订单编号
- 达人筛�?
操作按钮�?
- 查询
- 重置

筛选语义：

- 订单编号：支持模糊匹�?- 达人筛选：按达人昵称模糊匹�?
### 6.3 Table Columns

表格字段如下�?
- `#`
- `订单编号`
- `用户`
- `订单目的地`
- `达人`
- `达人地址`
- `车费`
- `里程`
- `接单时间`
- `出发时间`
- `到达时间`
- `开始服务时间`

列展示说明：

- 用户：头像、昵称、性别
- 订单目的地：电话、地址、入口、经纬度
- 达人：头像、昵称、性别、年�?- 达人地址：电话、地址、经纬度
- 车费：固定保留两位小�?- 里程：展示为 `xkm`
- 时间列为空时显示“无�?
### 6.4 Default Behavior

- 默认�?`acceptedAt` 倒序
- 首屏直接加载数据
- 若当前后台已有统一分页模式，则复用现有分页组件和样�?- 本次不增加额外行操作�?
---

## 7. Data Model

### 7.1 Table

新增集合/表：`itinerary_records`

### 7.2 Fields

建议字段如下�?
- `itineraryRecordId`: 行程记录主键
- `orderId`: 订单 ID
- `orderNo`: 订单编号快照
- `user`
  - `userId`
  - `nickname`
  - `avatar`
  - `gender`
- `destination`
  - `phone`
  - `address`
  - `entrance`
  - `longitude`
  - `latitude`
- `escort`
  - `escortId`
  - `nickname`
  - `avatar`
  - `gender`
  - `age`
- `escortAddress`
  - `phone`
  - `address`
  - `longitude`
  - `latitude`
- `vehicleFee`
- `distanceKm`
- `acceptedAt`
- `departedAt`
- `arrivedAt`
- `serviceStartedAt`
- `createdAt`
- `updatedAt`

### 7.3 Snapshot Strategy

订单编号、用户信息、目的地信息、达人信息和达人地址都建议以快照方式存储�?
原因�?
- 后台列表页查询更稳定
- 历史记录不受后续资料变更影响
- 简化列表聚合逻辑

### 7.4 Indexes

建议建立以下索引�?
- `itineraryRecordId`
- `orderId`
- `orderNo`
- `acceptedAt`
- `escort.nickname`

---

## 8. API Design

### 8.1 Admin Query API

网关对后台暴露：

- `GET /admin/itinerary-records`

查询参数�?
- `orderNo`
- `escortKeyword`

返回结构沿用项目统一 envelope，`data` 为行程记录列表�?
### 8.2 Service Boundary

模块分层建议如下�?
- `apps/admin-web`
  - 新增页面、路由、API 封装、类型与前端测试
- `apps/gateway`
  - 新增后台控制器与服务层聚�?- `apps/evaluation-service`
  - 新增 `itinerary-records` 模块、实体、DTO、repository、service、controller

将行程记录放�?`evaluation-service`，和当前其它后台查询记录模块保持一致�?
---

## 9. Display Rules

- `车费` 固定保留两位小数
- `里程` 优先展示一位小数，整数去掉多余 `.0`
- 电话为空时显�?`无`
- 地址或入口为空时显示 `无`
- 时间节点为空时显�?`无`
- 头像为空时显示昵称首字占�?- 性别为空时显�?`未知`
- 年龄为空时不显示年龄

---

## 10. Testing Strategy

### 10.1 Frontend

- 路由新增后菜单可访问
- API 参数传递正�?- 用户/达人/地址列渲染正�?- 空值回退展示正确

### 10.2 Gateway

- 后台服务能正确转�?`orderNo` �?`escortKeyword`

### 10.3 Evaluation Service

- 订单编号和达人筛选逻辑正确
- 结果�?`acceptedAt` 倒序
- DTO 参数转换和默认行为正�?
---

## 11. Implementation Notes

本次实现以“列表查询页”为主，因此刻意不引入以下能力：

- 地图轨迹�?- 回放页面
- 录入表单
- 导出任务

这样可以把当前改动控制在清晰、可验证、低耦合的范围内�?