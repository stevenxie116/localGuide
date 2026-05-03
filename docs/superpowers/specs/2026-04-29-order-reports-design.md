# Order Reports Design

**Date:** 2026-04-29
**Scope:** 后台订单中心新增“订单报备”列表查询能�?
**Primary Roles:** `super_admin`, `operator`

---

## 1. Goal

在后台管理系统“订单中心”下新增子菜单“订单报备”，提供一页式列表查询能力，支持运营人员按订单编号、报备达人、报备类型、报备时间筛选报备记录，并查看报备图片与报备内容�?
本次目标是补齐后台查询闭环，不包含报备录入、编辑、审核、删除和导出�?
---

## 2. User Value

订单报备是订单履约过程中的异常和过程信息补充，运营后台需要独立查看这类记录，而不是混在订单详情备注中。单独建模后，运营可以快速完成以下工作：

- 查询某个订单的履约报备记�?- 查看某个达人的历史报备情�?- 根据报备类型快速筛查问题分�?- 通过图片和内容辅助判断服务过程情�?
---

## 3. Scope

### 3.1 Included

- 后台菜单新增“订单报备�?- 新增 `/orders/order-reports` 路由和页�?- 新增订单报备列表查询接口
- 新增订单报备数据模型与存储表
- 支持图片缩略图展�?- 支持基础前后端测�?
### 3.2 Excluded

- 新增报备录入入口
- 编辑、删除报�?- 报备审核�?- 报备导出
- 报备详情弹窗或详情页
- 报备与订单流程联动操�?
---

## 4. Information Architecture

本次只扩展“订单中心”分组：

- 服务订单
- 活动订单
- 服务评价
- 服务评价标签
- 订单报备

“订单报备”与“服务评价”同级，不挂到“服务订单详情”内页中，避免运营在跨订单检索时受限�?
---

## 5. Page Design

### 5.1 Layout

页面遵循现有后台列表页样式，结构分为两块�?
- 顶部筛选区
- 下方表格�?
排版参考用户提供截图，保持与现�?Element Plus 列表页一致的留白、表单与表格风格�?
### 5.2 Filters

筛选项如下�?
- 订单编号
- 报备达人
- 报备类型
- 报备时间区间

操作按钮�?
- 查询
- 重置

筛选语义：

- 订单编号：支持模糊匹�?- 报备达人：按达人昵称模糊匹配
- 报备类型：精确匹�?- 报备时间区间：按 `reportedAt` 过滤

### 5.3 Table Columns

表格字段如下�?
- `ID`
- 达人信息
- 订单编号
- 报备类型
- 报备内容
- 报备图片
- 报备时间

列展示说明：

- 达人信息：展示头像、昵称、性别、年�?- 订单编号：展示业务订单号
- 报备类型：使用标签样式展�?- 报备内容：单行或两行截断展示
- 报备图片：支�?0-N 张图片缩略图，无图显示“无�?- 报备时间：展示完整时间戳

### 5.4 Default Behavior

- 默认�?`reportedAt` 倒序
- 首屏直接加载第一页数�?- 暂不提供分页外观以外的复杂交�?- 若现有后台列表页已统一分页模式，则复用项目现有分页组件/样式

---

## 6. Data Model

### 6.1 Table

新增集合/表：`order_reports`

### 6.2 Fields

建议字段如下�?
- `id`: 报备记录主键
- `orderId`: 订单 ID 或订单业务编号关联字�?- `orderNo`: 订单编号快照，用于后台直接展示和查询
- `escortId`: 达人 ID
- `escortNameSnapshot`: 达人昵称快照
- `escortAvatarSnapshot`: 达人头像快照
- `escortGenderSnapshot`: 达人性别快照
- `escortAgeSnapshot`: 达人年龄快照
- `reportType`: 报备类型 code
- `reportTypeLabel`: 报备类型中文标签快照
- `content`: 报备内容
- `images`: 图片 URL 数组
- `reportedAt`: 报备时间
- `createdAt`: 创建时间
- `updatedAt`: 更新时间

### 6.3 Type Design

`reportType` 建议存稳�?code，前后端再映射标签。原因：

- 避免数据库里直接依赖中文文案
- 后续改标签文案时不需要迁移历史数�?- 方便前后端统一做枚举和颜色映射

初始类型建议�?
- `time_report`: 时间报备
- `item_report`: 物件报备
- `other_report`: 其它报备

如果后续业务新增类型，直接扩展枚举即可�?
### 6.4 Indexes

建议建立以下索引�?
- `orderNo`
- `escortNameSnapshot`
- `reportType`
- `reportedAt`
- 组合索引：`reportedAt` + `reportType`

目标是支撑后台列表检索，不做复杂聚合分析�?
---

## 7. API Design

### 7.1 Admin Query API

网关对后台暴露：

- `GET /admin/order-reports`

查询参数�?
- `orderNo`
- `escortKeyword`
- `reportType`
- `reportedFrom`
- `reportedTo`

返回结构沿用项目统一 envelope，`data` 为列表结果�?
### 7.2 Service Boundary

模块分层建议如下�?
- `apps/admin-web`
  - 新增页面、路由、API 封装、类型与前端测试
- `apps/gateway`
  - 新增后台控制器与服务层聚�?- `apps/evaluation-service`
  - 新增 `order-reports` 模块、实体、DTO、repository、service、controller

将报备放�?`evaluation-service`，原因是当前“服务评�?标签”已在该服务内，订单报备同样属于服务质量与履约过程记录，语义接近，便于复用现有模块模式�?
---

## 8. UI and Interaction Notes

页面实现遵循以下约束�?
- 与现有后台订单类页面视觉保持一�?- 不引入新的重型状态管�?- 图片列使用现�?Element Plus 图片预览能力
- 无图时显示明确文本，不留空白
- 报备类型使用颜色标签，提升列表扫读效�?
---

## 9. Error Handling

需要处理以下场景：

- 查询条件为空时允许直接查询全�?- 起止时间缺一时按已填写字段过�?- 图片数组为空时显示“无�?- 后端返回未知 `reportType` 时，前端回退展示原始标签或“未知类型�?
---

## 10. Testing Strategy

遵循现有项目的增量测试方式，至少覆盖以下内容�?
### 10.1 Frontend

- 路由新增后菜单可访问
- API 参数传递正�?- 报备类型标签映射正确
- 无图场景显示“无�?
### 10.2 Gateway

- 后台服务能正确转发查询参�?- 接口返回结构符合后台调用预期

### 10.3 Evaluation Service

- 查询筛选逻辑正确
- 时间倒序正确
- DTO 参数转换和默认值行为正�?
---

## 11. Implementation Notes

本次实现以“列表查询页”为主，因此刻意不引入以下能力：

- 创建表单
- 审核状态流�?- 详情�?- 导出任务

这样可以把当前改动控制在清晰、可验证的范围内，后续如需扩展，再以独立增量迭代追加�?
---

## 12. Recommendation

采用独立 `order-reports` 模块实现，而不是把报备能力塞进现有 `orders` 模块�?
推荐理由�?
- 语义边界清晰
- 便于和“服务评价”保持平行结�?- 后续新增详情、审核、导出、统计时扩展成本更低
- 不污染已有订单查询接口和类型定义
