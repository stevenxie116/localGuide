# Helpplay Admin Web MVP Design

**Date:** 2026-04-28
**Scope:** MVP 运营后台
**Primary Roles:** `super_admin`, `operator`

---

## 1. Goal

�?helpplay 首期业务上线提供一套可用的 PC 运营后台，支撑平台日常运营闭环：

- 后台账号登录与权限控�?- 用户与地陪运营管�?- 订单查询与异常处�?- 评价投诉处理
- 基础系统配置
- 首页核心经营数据查看

本期目标不是建设完整中台，而是优先支撑平台从“业务脚手架”进入“可运营 MVP”阶段�?
---

## 2. Product Positioning

后台管理系统定位为“运营中台”，不是财务后台、调度后台、客服后台的全集合�?
首期优先服务�?
- `super_admin`
  - 管理后台账号、角色、基础配置
  - 查看全部业务数据
  - 执行高权限操�?- `operator`
  - 处理日常用户、地陪、订单、评价、投诉运营工�?  - 不负责财务结算和应急调�?
首期不支持：

- 财务人员专属工作�?- 应急调度员工作�?- 多组织、多租户能力
- 精细化审批流
- BI 大屏与复杂分析报�?
---

## 3. MVP Scope

### 3.1 Included

1. 登录与权�?2. 首页看板
3. 用户管理
4. 地陪管理
5. 订单管理
6. 评价与投�?7. 系统配置
8. 账号与角色管�?
### 3.2 Excluded

1. 财务对账与退款工作台
2. 应急调度大�?3. 活动运营 / CMS 内容运营
4. 高级数据分析与自定义报表
5. 审计中心完整查询系统
6. 多级审批�?
---

## 4. Information Architecture

建议后台左侧菜单结构如下�?
### 4.1 工作�?
- 首页概览

### 4.2 用户中心

- 用户管理
- 地陪管理

### 4.3 交易中心

- 订单管理

### 4.4 服务质量

- 评价管理
- 投诉处理

### 4.5 系统设置

- 服务配置
- 字典配置
- 消息模板
- 账号与角�?
---

## 5. Module Design

### 5.1 登录与权�?
**Purpose**

为后台提供独立的登录入口和角色控制能力�?
**MVP Functions**

- 后台账号登录 / 退�?- 登录态维�?- 路由级权限控�?- 菜单级权限控�?- 按钮级权限控制（首期只覆盖高风险操作�?
**Notes**

- 首期 RBAC 仅支�?`super_admin` �?`operator`
- 不做复杂权限编排 UI
- 高风险操作建议加入二次确�?
### 5.2 首页看板

**Purpose**

给运营人员提供日常开工入口和平台总体状态概览�?
**MVP Functions**

- 总用户数
- 地陪总数
- 今日订单�?- 待审核地陪数
- 待处理投诉数
- 最近订单动�?
**Data Source**

- `user-service`
- `escort-service`
- `order-service`
- `evaluation-service`

### 5.3 用户管理

**Purpose**

查看和维护平台注册用户信息�?
**MVP Functions**

- 用户列表
- 用户详情
- 账号状态查�?- 实名信息查看
- 紧急联系人查看
- 用户备注

**List Filters**

- 关键�?- 注册时间
- 账号状�?- 用户角色

### 5.4 地陪管理

**Purpose**

支撑地陪入驻审核、资料管理和服务状态管理�?
**MVP Functions**

- 地陪列表
- 入驻申请审核
- 资质信息查看
- 上下线状态切�?- 等级与服务能力维�?- 审核备注

**List Filters**

- 审核状�?- 服务类型
- 上线状�?- 注册时间

### 5.5 订单管理

**Purpose**

支撑订单运营、异常排查和基础人工处理�?
**MVP Functions**

- 订单列表
- 订单详情
- 状态流转时间线
- 用户与地陪关联查�?- 异常订单标记
- 取消原因查看
- 人工备注

**List Filters**

- 订单�?- 用户
- 地陪
- 订单状�?- 服务类型
- 下单时间

### 5.6 评价与投�?
**Purpose**

支撑服务质量运营闭环�?
**MVP Functions**

- 评价列表
- 评分筛�?- 投诉列表
- 投诉详情
- 处理状态更�?- 处理备注记录

### 5.7 系统配置

**Purpose**

维护平台基础运营参数，减少开发介入频率�?
**MVP Functions**

- 服务类目配置
- 字典项配�?- 消息模板配置
- 基础参数配置

**Constraints**

- 首期仅支持低风险配置�?- 支付、风控、核心密钥类配置不进入后�?
### 5.8 账号与角�?
**Purpose**

由超级管理员维护后台账号�?
**MVP Functions**

- 后台账号列表
- 创建 / 禁用账号
- 角色分配
- 重置密码

---

## 6. Page Pattern

首期页面统一收敛为三种模式：

### 6.1 列表�?
- 查询条件�?- 表格�?- 分页�?- 行操作区

适用于：

- 用户管理
- 地陪管理
- 订单管理
- 评价管理
- 投诉处理

### 6.2 详情�?
- 基础信息卡片
- 状态信�?- 时间�?- 备注记录
- 关联对象

适用于：

- 用户详情
- 地陪详情
- 订单详情
- 投诉详情

### 6.3 配置�?
- 分组表单
- 保存 / 发布操作
- 变更提示

适用于：

- 字典配置
- 服务配置
- 消息模板

---

## 7. Technical Plan

### 7.1 Frontend Stack

- Vue 3
- Vite
- TypeScript
- Element Plus
- Pinia
- Vue Router 4

项目落位�?
- `apps/admin-web`

### 7.2 Backend Access Strategy

首期后台不新增独�?`admin-service`�?
建议策略�?
- 基础 CRUD 与查询：通过现有 `gateway` 访问各业务微服务
- 跨服务聚合页面：�?`gateway` 增加管理态聚合接�?
这样做的好处�?
- 不新增一个管理端专属服务
- 保持现有微服务边�?- 降低 MVP 复杂�?
### 7.3 Permission Model

首期角色模型�?
- `super_admin`
- `operator`

权限粒度�?
- 页面访问权限
- 菜单显示权限
- 高风险按钮权�?
不做�?
- 行级数据权限
- 组织级数据隔�?- 动态权限编排系�?
### 7.4 Frontend Architecture

建议目录�?
```text
apps/admin-web/src/
  api/
  components/
  composables/
  layouts/
  router/
  stores/
  types/
  utils/
  views/
```

核心基础能力�?
- 统一布局�?- 登录�?- 权限路由守卫
- 统一请求封装
- 通用表格查询�?- 表单弹窗封装
- 详情抽屉 / 详情页模�?
---

## 8. API Planning

### 8.1 Direct Service Access

优先直接消费�?
- `user-service`
- `escort-service`
- `order-service`
- `evaluation-service`
- `common-service`

### 8.2 Gateway Aggregation APIs

建议�?`gateway` 新增管理态聚合接口的页面�?
- 首页看板
- 订单详情聚合信息
- 投诉详情聚合信息

聚合原则�?
- 聚合只做页面所需编排
- 不重复实现业务规�?- 不在 gateway 中沉淀复杂管理逻辑

---

## 9. Delivery Phases

### Phase 1: Admin Foundation

- 登录�?- 权限模型
- 主布局
- 菜单
- 路由守卫
- 统一 API 基础设施

### Phase 2: Core Operations

- 首页看板
- 用户管理
- 地陪管理
- 订单管理

### Phase 3: Quality And Config

- 评价管理
- 投诉处理
- 系统配置
- 账号与角�?
### Phase 4: Stabilization

- 联调
- 权限验收
- 异常态处�?- 操作审计补充
- 发布上线

---

## 10. Risks

### 10.1 Backend Management APIs Incomplete

风险�?
现有业务服务更偏面向 C 端流程，后台所需查询接口可能不足�?
应对�?
- 优先补管理态列�?/ 详情接口
- 聚合需求放�?gateway

### 10.2 Scope Expansion

风险�?
后台很容易被不断加入财务、客服、调度、BI 等需求�?
应对�?
- 锁定首期只支�?`super_admin`、`operator`
- 锁定 7 �?MVP 模块

### 10.3 Permission Complexity

风险�?
过早做细粒度权限系统会显著拖慢交付�?
应对�?
- 首期只做双角�?RBAC
- 后续再扩展到权限点系�?
---

## 11. Recommendation

推荐采用“轻�?MVP 运营后台”方案：

- 先做运营闭环，不做全岗位中台
- 前端项目固定�?`apps/admin-web`
- 后端优先复用现有微服务与 gateway
- 以列表页 / 详情�?/ 配置页三种页面模型快速交�?
该方案最适合当前项目阶段，能以最低复杂度支撑业务上线和运营启动�?