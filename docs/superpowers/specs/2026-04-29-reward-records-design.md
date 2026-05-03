# Reward Records Design

**Date:** 2026-04-29
**Scope:** 后台订单中心新增“打赏记录”列表查询能�?
**Primary Roles:** `super_admin`, `operator`

---

## 1. Goal

在后台管理系统“订单中心”下新增子菜单“打赏记录”，提供一页式列表查询能力，支持运营人员按原始订单号、打赏用户、被打赏达人、打赏时间查询打赏记录，并查看金额、支付方式和各方收益分配�?
本次目标是补齐后台对打赏行为的运营查询闭环，不包含打赏记录的录入、编辑、删除、审核和导出�?
---

## 2. User Value

打赏记录属于订单履约和用户付费行为中的资金类过程记录。运营后台需要独立查看这类记录，用于判断订单附加消费、达人收益构成、代理商分润和平台收益情况，而不是混在订单详情备注中�?
单独建模后，后台可以完成以下工作�?
- 查询某个原始订单是否发生过打�?- 追踪某个用户的打赏行�?- 查看某个达人的被打赏收益记录
- 辅助核对达人、代理商和平台收益分�?
---

## 3. Scope

### 3.1 Included

- 后台菜单新增“打赏记录�?- 新增 `/orders/reward-records` 路由和页�?- 新增打赏记录列表查询接口
- 新增打赏记录数据模型与存储表
- 支持基础前后端测�?
### 3.2 Excluded

- 新增打赏记录录入入口
- 编辑、删除打赏记�?- 审核�?- 导出
- 详情弹窗或详情页
- 打赏动作触发接口

---

## 4. Information Architecture

本次扩展“订单中心”分组，建议菜单结构如下�?
- 服务订单
- 活动订单
- 服务评价
- 服务评价标签
- 订单报备
- 催单记录
- 打赏记录

“打赏记录”与“订单报备”“催单记录”“服务评价”同级，保持订单中心下运营过程记录和资金记录在菜单层级上的一致性�?
---

## 5. Page Design

### 5.1 Layout

页面遵循现有后台列表页样式，结构分为两块�?
- 顶部筛选区
- 下方表格�?
排版以用户提供截图为准，保持与现�?Element Plus 列表页一致的留白和视觉节奏�?
### 5.2 Filters

筛选条件如下：

- 原始订单�?- 打赏用户
- 被打赏达�?- 打赏时间区间

操作按钮�?
- 查询
- 重置

筛选语义：

- 原始订单号：支持模糊匹配
- 打赏用户：按昵称或手机号模糊匹配
- 被打赏达人：按昵称模糊匹�?- 打赏时间区间：按 `rewardedAt` 过滤

### 5.3 Table Columns

表格字段如下�?
- `打赏单号`
- `打赏类型`
- `原始订单号`
- `用户`
- `达人信息`
- `打赏金额`
- `打赏方式`
- `达人收益`
- `达人代理商收益`
- `用户代理商收益`
- `平台收益`
- `打赏时间`
- `第三方交易流水号`

列展示说明：

- 用户：头像、昵称、性别
- 达人信息：头像、昵称、性别、年�?- 打赏类型：首期显示“订单打赏�?- 打赏金额、达人收益：固定保留两位小数
- 代理商收益、平台收益：每列展示两行，分别为“比例”和“收益�?- 第三方交易流水号为空时显示“无�?
### 5.4 Default Behavior

- 默认�?`rewardedAt` 倒序
- 首屏直接加载数据
- 若当前后台已有统一分页模式，则复用现有分页组件和样�?- 本次不增加额外行操作�?
---

## 6. Data Model

### 6.1 Table

新增集合/表：`reward_records`

### 6.2 Fields

建议字段如下�?
- `rewardRecordId`: 打赏单号
- `rewardType`: 打赏类型 code
- `rewardTypeLabel`: 打赏类型文案快照
- `sourceOrderId`: 原始订单 ID
- `sourceOrderNo`: 原始订单号快�?- `user`
  - `userId`
  - `nickname`
  - `avatar`
  - `gender`
  - `phone`
- `escort`
  - `escortId`
  - `nickname`
  - `avatar`
  - `gender`
  - `age`
- `rewardAmount`: 打赏金额
- `paymentMethod`: 打赏方式
- `escortIncome`: 达人收益
- `escortAgentRate`: 达人代理商比�?- `escortAgentIncome`: 达人代理商收�?- `userAgentRate`: 用户代理商比�?- `userAgentIncome`: 用户代理商收�?- `platformRate`: 平台比例
- `platformIncome`: 平台收益
- `thirdPartyTradeNo`: 第三方交易流水号
- `rewardedAt`: 打赏时间
- `createdAt`: 创建时间
- `updatedAt`: 更新时间

### 6.3 Type Design

`rewardType` 建议存稳�?code，`rewardTypeLabel` 作为文案快照保存�?
首期类型建议�?
- `order_reward`: 订单打赏

`paymentMethod` 首期兼容�?
- `balance`
- `wechat`
- `alipay`

### 6.4 Snapshot Strategy

原始订单号、用户信息、达人信息都建议以快照方式存储在记录中，而不是纯运行时关联查询�?
原因�?
- 后台列表页查询更稳定
- 用户或达人资料后续变更时，不影响历史记录展示
- 简化列表页聚合逻辑

### 6.5 Indexes

建议建立以下索引�?
- `rewardRecordId`
- `sourceOrderId`
- `sourceOrderNo`
- `rewardedAt`
- `user.nickname`
- `escort.nickname`

目标是支撑后台列表检索和收益查询，不做复杂聚合分析�?
---

## 7. API Design

### 7.1 Admin Query API

网关对后台暴露：

- `GET /admin/reward-records`

查询参数�?
- `sourceOrderNo`
- `userKeyword`
- `escortKeyword`
- `rewardedFrom`
- `rewardedTo`

返回结构沿用项目统一 envelope，`data` 为打赏记录列表�?
### 7.2 Service Boundary

模块分层建议如下�?
- `apps/admin-web`
  - 新增页面、路由、API 封装、类型与前端测试
- `apps/gateway`
  - 新增后台控制器与服务层聚�?- `apps/evaluation-service`
  - 新增 `reward-records` 模块、实体、DTO、repository、service、controller

将打赏记录放�?`evaluation-service`，因为它和“服务评价”“订单报备”“催单记录”一样，属于后台运营查询场景中的过程型记录，边界更接近评价服务而不是订单主数据�?
---

## 8. UI and Interaction Notes

页面实现遵循以下约束�?
- 与现有后台订单类页面视觉保持一�?- 不引入新的重型状态管�?- 头像为空时显示昵称首字占�?- 性别缺失时显示“未知�?- 年龄缺失时不强行显示年龄文案
- 收益列按照截图做成两行结构，增强扫读效率

---

## 9. Display Rules

### 9.1 Amount Formatting

- `打赏金额`、`达人收益` 固定保留两位小数
- `达人代理商收益`、`用户代理商收益`、`平台收益` 展示格式为：
  - `比例: x%`
  - `收益: xx.xx`

### 9.2 Empty Value Handling

- 第三方交易流水号为空时显�?`无`
- 头像为空时显示昵称首字占�?- 性别为空时显�?`未知`
- 年龄为空时不显示年龄
- 比例或收益为空时回退�?`0%` �?`0.00`
- 后端没有数据时返回空列表，不报错

---

## 10. Error Handling

需要处理以下场景：

- 原始订单号为空时允许直接查询全部
- 时间区间缺一时按已填写字段过�?- 用户或达人信息不完整时使用回退展示
- 第三方交易流水号为空时仍正常展示该记�?
---

## 11. Testing Strategy

遵循项目当前的增量测试方式，至少覆盖以下内容�?
### 11.1 Frontend

- 路由新增后菜单可访问
- API 参数传递正�?- 金额、收益列渲染正确
- 空头像、空流水号场景渲染正�?
### 11.2 Gateway

- 后台服务能正确转发查询参数到 `evaluation-service`
- 接口返回结构符合后台调用预期

### 11.3 Evaluation Service

- 原始订单号、用户、达人、时间区间筛选逻辑正确
- 结果�?`rewardedAt` 倒序
- DTO 参数转换和默认行为正�?
---

## 12. Implementation Notes

本次实现以“列表查询页”为主，因此刻意不引入以下能力：

- 录入表单
- 审核流转
- 详情�?- 导出任务

这能保证本次改动保持在清晰、可验证、低耦合的范围内，后续如需扩展，再用独立增量迭代追加�?
---

## 13. Recommendation

采用独立 `reward-records` 模块实现，而不是把打赏记录塞进现有 `orders` 模块�?
推荐理由�?
- 语义边界清晰
- 与“订单报备”“催单记录”“服务评价”保持同类结�?- 后续扩展统计、详情、导出时成本更低
- 不污染现有订单查询接口和类型定义
