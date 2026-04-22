# 地陪服务平台（helpplay）脚手架期设计文档

- **日期**：2026-04-22
- **作者**：星野
- **阶段**：脚手架期（Scaffolding Phase）
- **状态**：待 review

---

## 1. 项目背景

本项目为"地陪服务平台"，面向 C 端游客提供 10 项标准化地陪服务（全景路线、傍晚微醺、兴趣搭子、文化沉浸、城市摄影、亲子研学、银发陪伴、商务差旅、应急协助、夜间护送），打通"用户预订 → 地陪接单 → 服务执行 → 评价 → 应急响应"全链路。

完整业务需求见 [`docs/requirements/地陪服务平台项目需求.docx`](../../requirements/地陪服务平台项目需求.docx)。

## 2. 规模与性能目标

| 指标 | 初期 | 终局 |
|---|---|---|
| 日活用户（DAU） | 1w+ | 10w+ |
| 日请求量（估算 20 次/人） | ~20w/天 | ~200w/天 |
| 业务高峰 QPS | ~30 | ~300 |
| 大促 / 营销峰值 QPS | ~100 | 1000–3000 |
| 日订单量（5% 转化） | ~500 | ~5000（大促 × 3） |
| WebSocket 并发长连接 | ~2000 | 1–2w |
| **P99 响应时间** | 读 < 300ms / 写 < 800ms | 同左 |
| **可用率 SLA** | ≥ 99.9% | ≥ 99.9% |

## 3. 本阶段范围（明确边界）

### ✅ 在范围内

- 代码仓库初始化（Git + pnpm monorepo + 目录结构）
- 后端 10 个微服务骨架（含 gateway / ws-gateway）
- 前端 3 个端骨架（用户端小程序 / 服务端小程序 / PC 后台）
- 共享能力库 `libs/*`（auth / cache / lock / idempotency / throttler / logger / mongo / redis / mq / telemetry / swagger / exceptions / config / cos / design-tokens）
- 开发 / 生产 Docker Compose 编排
- GitHub Actions CI 流水线
- 监控栈（Prometheus / Grafana / Jaeger / Loki）本地编排
- 压测模板（k6）
- 开发规范 / Git 规范 / 代码规范（CLAUDE.md）
- Swagger / OpenAPI 聚合入口

### ❌ 不在范围内（交由后续 MVP / 迭代期）

- 任何具体业务功能实现（仅保留接口签名 + Mock）
- UI/UX 高保真视觉设计（脚手架期 TDesign 默认主题占位）
- 微信支付真实对接（留接口位 + Mock）
- 真实数据迁移 / 数据治理
- k8s 部署（脚手架期用 Docker Compose；镜像按 k8s-ready 标准设计）
- APM（Prometheus 已覆盖核心指标，APM 留埋点位置）

## 4. 原型定位说明

`docs/prototype/原型参考.html` 仅作为**信息架构 / 页面模块划分 / 交互流程**的参考。

**配色、字体、间距、插画、动效、组件视觉**等 UI/UX 细节**不以原型为准**，由后续 UI/UX 专项设计阶段重新设计，通过 `libs/design-tokens` 统一注入各前端。

## 5. 技术选型（全部已确认）

| 层 | 选型 |
|---|---|
| 后端框架 | NestJS 10 + **Fastify adapter** + TypeScript 5 |
| 仓库组织 | **pnpm workspaces monorepo**（后端 + 前端 + 文档） |
| 包管理 | pnpm 9.x |
| Node 版本 | ≥ 20.x LTS |
| 用户端 / 服务端小程序 | **微信原生**（WXML + WXSS + TypeScript） + miniprogram-ci |
| 小程序 UI | TDesign MiniProgram（主题重写，不锁原型配色） |
| 小程序状态管理 | mobx-miniprogram + mobx-miniprogram-bindings |
| PC 后台 | Vue 3 + Vite + TypeScript + Element Plus + Pinia + Vue Router 4 |
| 主数据库 | MongoDB 7.x（每服务独立 database；生产 Replica Set） |
| 缓存 / 会话 | Redis 7.x（多 DB 分用途；生产 Sentinel / Cluster） |
| 消息队列 | RabbitMQ 3.x（生产镜像队列集群） |
| 对象存储 | **腾讯云 COS**（小程序 STS 临时签名直传） |
| 代码托管 | GitHub |
| CI/CD | GitHub Actions |
| 监控 | Prometheus + Grafana + Jaeger + Loki |
| 部署 | Docker Compose（脚手架期 + 生产单机）+ Nginx 反代；镜像 k8s-ready |
| 压测 | k6 |

## 6. 仓库目录结构

```
helpplay/
├── apps/                             # 可独立部署的应用
│   ├── gateway/                      # API 网关（Fastify）
│   ├── user-service/
│   ├── escort-service/
│   ├── service-booking-service/
│   ├── order-service/
│   ├── payment-service/              # 预留微信支付 / Mock
│   ├── emergency-service/
│   ├── evaluation-service/
│   ├── data-analysis-service/
│   ├── common-service/
│   ├── ws-gateway/                   # WebSocket 网关（位置共享 / 应急）
│   ├── miniprogram-user/             # 用户端小程序（微信原生 + TS）
│   ├── miniprogram-escort/           # 服务端小程序（微信原生 + TS）
│   └── admin-web/                    # PC 后台（Vue 3 + Vite）
├── libs/                             # 后端共享能力库（TypeScript）
│   ├── shared-types/                 # 前后端共享 interface/enum（无装饰器）
│   ├── shared-dto/                   # 后端专用 DTO（class-validator + swagger）
│   ├── auth/
│   ├── cache/                        # 多级缓存（LRU + Redis）
│   ├── lock/                         # Redlock 分布式锁
│   ├── idempotency/                  # Idempotency-Key 中间件
│   ├── circuit-breaker/              # opossum 封装
│   ├── throttler/                    # 多级限流
│   ├── logger/                       # Winston + traceId
│   ├── mongo/                        # 连接池 + Repository 基类
│   ├── redis/                        # ioredis 封装
│   ├── mq/                           # RabbitMQ 封装（生产者/消费者 + DLQ）
│   ├── telemetry/                    # OpenTelemetry + Prometheus metrics
│   ├── swagger/                      # 统一 Swagger 装饰器 / 聚合
│   ├── exceptions/                   # 业务错误码 + 全局 Filter
│   ├── config/                       # @nestjs/config + joi 校验
│   ├── cos/                          # 腾讯云 COS SDK + STS 临时签名
│   └── design-tokens/                # 设计 token 源 + 转换产物
├── miniprogram-shared/               # 两个小程序共享代码
│   ├── request/                      # wx.request 封装 + 拦截器 + 重试
│   ├── auth/                         # wx.login + token 管理
│   └── utils/
├── docker/
│   ├── docker-compose.dev.yml        # 开发基础设施（Mongo/Redis/RabbitMQ + 管理 UI）
│   ├── docker-compose.observability.yml
│   ├── docker-compose.prod.yml       # 生产 all-in-one
│   ├── Dockerfile.service            # 通用多阶段 Dockerfile
│   └── Dockerfile.admin-web
├── nginx/                            # 生产反代 + WS sticky session + gzip
├── k8s/                              # 预留模板
├── scripts/
│   ├── loadtest/                     # k6 压测脚本
│   ├── seed/                         # 种子数据
│   ├── migrations/                   # 数据库迁移脚本（YYYYMMDD-HHmm-<desc>.ts）
│   └── miniprogram-ci.ts             # 小程序自动预览 / 上传
├── docs/
│   ├── requirements/                 # 原始需求文档
│   ├── prototype/                    # 原型参考（仅信息架构）
│   ├── superpowers/specs/            # 设计文档（本文件所在目录）
│   ├── openapi/                      # 导出的 OpenAPI JSON
│   └── CODEMAPS/                     # 自动生成的 codemap
├── .github/workflows/                # GitHub Actions
├── .vscode/
├── pnpm-workspace.yaml
├── nest-cli.json                     # NestJS monorepo 配置
├── tsconfig.base.json
├── .env.example
├── .gitignore
├── CLAUDE.md                         # 项目规范（AI / 人类协作参考）
├── README.md
└── package.json
```

## 7. 微服务职责

| 服务 | 职责 | 关键技术 |
|---|---|---|
| **gateway** | 统一入口、JWT 校验、限流、熔断、请求路由、Swagger 聚合、`x-request-id` 注入 | Fastify + http-proxy + opossum |
| **ws-gateway** | 位置共享 / 应急推送 / 消息推送的 WebSocket 长连接入口 | Socket.io + @socket.io/redis-adapter |
| **user-service** | 注册登录、实名认证、紧急联系人、用户分级 | JWT + Redis session |
| **escort-service** | 地陪入驻、资质审核、分级、接单状态 | — |
| **service-booking-service** | 10 项服务展示、搜索筛选、在线预订、改期 / 取消、地陪匹配 | 多级缓存（首页 / 详情） |
| **order-service** | 订单创建、状态机、超时计费、轨迹追溯 | 分布式锁 + 幂等 + 状态机 |
| **payment-service** | 微信支付对接、退款、账单、Webhook 签名校验 | 幂等 + 防重放 |
| **emergency-service** | 紧急呼叫、应急事件处理、7×24 响应 | MQ 广播 + WS 推送 |
| **evaluation-service** | 服务评价、投诉处理、评价审核 | 分片（按 escortId） |
| **data-analysis-service** | 运营统计、用户画像、趋势分析 | MQ 消费埋点 → 聚合 |
| **common-service** | 公共能力（地理、验证码、短信、消息模板、字典） | — |

## 8. 关键架构决策

### 8.1 微服务通信

- **同步（服务间）**：REST / JSON；所有外部请求走 gateway；服务间互调通过内网 service name（Docker Compose 网络别名）+ `x-internal-token` 头
- **异步**：RabbitMQ；默认 manual ack + DLQ + 3 次重试
  - exchange 命名：`hp.{domain}`（如 `hp.order` / `hp.emergency`）
  - queue 命名：`hp.{service}.{event}`（如 `hp.notification.order_paid`）
- **不使用 gRPC**（Node 场景复杂度换不回足够收益）

### 8.2 数据存储

| 组件 | 开发 | 生产 |
|---|---|---|
| MongoDB | 单实例 | **Replica Set（1 主 2 从）**，关键库预留 **sharding key** |
| Redis | 单实例 | **Sentinel 或 Cluster**，热点 key 本地缓存兜底 |
| RabbitMQ | 单实例 | **镜像队列集群（3 节点）** |

**Redis DB 分区**：

| DB | 用途 |
|---|---|
| 0 | session / JWT refresh 白名单 |
| 1 | ratelimit（多级限流） |
| 2 | lock（Redlock） |
| 3 | cache（L2 分布式缓存） |
| 4 | idempotency（幂等键） |
| 5 | delay-queue（延时任务） |
| 6 | ws-session（Socket.io adapter） |
| 7 | 业务临时数据（验证码 / 短时 token） |

**Key 规范**：`hp:{env}:{service}:{module}:{biz_key}`，**强制 TTL**。

**预留分片键**（设计期必须定）：

| 集合 | 分片键 | 说明 |
|---|---|---|
| `orders` | `userId` hash | 用户查订单走本分片 |
| `evaluations` | `escortId` hash | 地陪聚合评价走本分片 |
| `locations` | `orderId` hash | 位置轨迹按订单聚簇 |
| `audit_logs` | `createdAt` 范围 | 冷热分离 |

**跨服务数据**：通过 gateway API 调用或事件同步（冗余必要字段），**禁止**跨服务直接读他人库。

### 8.3 认证 / 鉴权

- **JWT**：access token 2h，refresh token 7d（Redis 白名单可主动吊销）
- **登录方式**：微信小程序 `wx.login` → 后端 `code2session` → 换发 JWT；手机号 + 验证码（common-service 下发）
- **网关鉴权**：gateway 校验 JWT，通过 `x-user-id / x-user-role / x-request-id` header 向下游透传；下游信任 gateway 注入
- **RBAC 角色**：`user / escort / operator / admin`，装饰器 `@Roles('operator','admin')`
- **敏感操作**：管理端 / 删除 / 导出 / 支付 / 配置变更强制二次校验权限边界 + 审计日志

### 8.4 高并发保障

#### 8.4.1 多级缓存（`libs/cache`）

- **L1 本地**：`lru-cache`，存只读热数据（服务 / 地陪 / 字典），TTL 30s
- **L2 Redis**：分布式缓存，TTL 5–30min
- **L3 MongoDB**：兜底
- 装饰器：`@Cacheable({ key, ttl, l1, l2 })`
- **防护三兄弟**：
  - 穿透：空值占位 + 布隆过滤器（地陪 id / 服务 id 全量预热）
  - 击穿：Redis 互斥锁 + 逻辑过期
  - 雪崩：TTL 添加随机偏移、关键 key 错峰过期

#### 8.4.2 分布式锁（`libs/lock`）

- 基于 Redlock 算法封装（redlock 库）
- 装饰器 `@DistributedLock({ key, ttl, waitMs })`，自动续期（看门狗）
- 用途：订单创建防重复、支付回调串行化、库存扣减、改期锁定

#### 8.4.3 幂等（`libs/idempotency`）

- 所有写接口强制支持 `Idempotency-Key` 请求头
- Redis 存 `hp:{env}:idempotent:{key}` → `{ status, result }`，TTL 24h
- 首次成功后缓存结果，重复请求直接返回
- 覆盖：支付回调 / 订单创建 / 改期 / 退款 / 应急呼叫

#### 8.4.4 多级限流（`libs/throttler`）

| 层级 | 策略 |
|---|---|
| 网关 - IP | 300 req/min/IP |
| 网关 - 用户 | 100 req/min/user |
| 接口粒度 | 登录 / 验证码 20 req/min，支付 10 req/min |
| 服务内部 | 热点接口（下单 / 匹配）本地令牌桶兜底 |

实现：`@nestjs/throttler` + Redis store。

#### 8.4.5 熔断（`libs/circuit-breaker`）

- 基于 opossum 封装
- 触发条件：下游失败率 > 50%，10s 熔断
- fallback：返回降级数据或缓存快照，不让请求雪崩

#### 8.4.6 异步削峰

- 订单创建、支付回调后处理、消息推送、超时计费、统计埋点全部走 RabbitMQ
- 消费者**必须幂等**（同 8.4.3）

#### 8.4.7 长连接（`ws-gateway`）

- Socket.io + Redis adapter（多实例共享会话）
- Nginx sticky session（`ip_hash` 或 cookie-based）
- 心跳 30s，断线重连
- 订阅模型：`location:{orderId}` / `emergency:{userId}` / `notify:{userId}`
- 单实例建议上限 1w 连接，10w 在线 ≈ 10 副本

### 8.5 Swagger / OpenAPI（硬性要求）

- **每个微服务**独立：`http://host:port/api-docs`
- **网关**聚合：`http://gateway/docs`，统一 Authorize 入口，按 tag 分组
- **规范**：所有 Controller 必须挂 `@ApiOperation / @ApiResponse / @ApiBearerAuth`；DTO 必须 `@ApiProperty`
- **CI 静态检查**：新增 Controller 未挂 Swagger 装饰器则构建失败
- **生产安全**：Swagger 生产环境关闭或 basic-auth 保护，不暴露内部路由

### 8.6 统一响应 / 错误码

```ts
// 成功
{ code: 0, message: 'ok', data: T, requestId: string }

// 失败
{
  code: 40001,                               // HTTP 风格数值码
  errorCode: 'USER.AUTH.TOKEN_EXPIRED',      // 业务码 {SERVICE}.{MODULE}.{CODE}
  message: 'Token 已过期',
  requestId: string,
  timestamp: number
}
```

- 业务码枚举由 `libs/exceptions` 统一维护
- 全局 `HttpExceptionFilter` 兜底，生产不暴露 stack trace

### 8.7 可观测性

| 维度 | 实现 |
|---|---|
| 日志 | Winston（JSON 格式） + daily-rotate-file，字段含 `requestId / userId / service / traceId` |
| 指标 | 每服务 `/metrics`（Prometheus 格式），Grafana 预置 dashboard |
| 链路追踪 | OpenTelemetry SDK → Jaeger，`traceId` / `spanId` 全链路透传 |
| 日志聚合 | stdout → Loki（生产）/ 本地文件（开发） |
| 告警 | AlertManager 接企微 / 飞书机器人（脚手架期仅预留配置） |

### 8.8 安全

- **Helmet**：全局启用
- **CORS**：白名单模式，拒绝 `*`
- **全局校验**：`class-validator` + `ValidationPipe({ whitelist, transform })`
- **敏感字段加密**：手机号 / 身份证 / 支付数据 AES-256 存库 + SHA256 哈希索引字段
- **限流**：登录 / 验证码 / 支付 / 应急等高风险接口额外限流 + 滑动窗口
- **Webhook**：签名 + 时间戳 + nonce 三重校验，Redis 存 5min 防重放
- **生产**：关闭 Swagger / stack trace / debug 路由
- **审计日志**：管理端 / 删除 / 导出 / 支付 / 配置变更必写

### 8.9 定时任务

- **agenda**（Mongo-backed）或自研 redis-lock scheduler
- 多副本防重：分布式锁 + 调度注册中心
- 场景：超时计费、数据统计日切、应急告警轮询、证书过期检查

### 8.10 CDN / 对象存储

- 图片 / 短视频 / 头像 / 评价图 / 身份证脱敏副本上传到 **腾讯云 COS + CDN**
- **预签名直传**：小程序调用 `libs/cos` 获取临时 STS 签名，直传 COS，不经后端
- 服务端仅存 `{ bucket, key, region, meta }`，不承接字节流
- 上传限制：类型 / 大小 / 后缀 / MIME 校验

## 9. 本地开发流程

```bash
# 1. 安装依赖
pnpm install

# 2. 启动基础设施（Mongo + Redis + RabbitMQ + 管理 UI）
pnpm dev:infra

# 3. 启动监控栈（可选）
pnpm dev:observability

# 4. 启动所有后端微服务（并发）
pnpm dev:all

# 或单独启动一个服务
pnpm --filter user-service start:dev

# 5. 启动 PC 后台
pnpm --filter admin-web dev

# 6. 小程序开发
# - 在微信开发者工具中导入 apps/miniprogram-user 目录
# - 配置 appid（占位）/ 后端网关地址
```

### 访问入口

| 入口 | 地址 | 用途 |
|---|---|---|
| API 网关 | http://localhost:3000 | 业务接口统一入口 |
| Swagger 聚合 | http://localhost:3000/docs | 所有服务接口文档 |
| 各服务 Swagger | http://localhost:30xx/api-docs | 单服务文档 |
| Grafana | http://localhost:3100 | 监控面板 |
| Jaeger UI | http://localhost:16686 | 链路追踪 |
| RabbitMQ 管理 | http://localhost:15672 | MQ 控制台 |
| Mongo Express | http://localhost:8081 | Mongo 管理 |
| MinIO（备用）/ COS 开发桶 | — | 文件存储 |

## 10. 部署

### 10.1 开发环境

- 本地 docker-compose 起基础设施 + 各服务 `start:dev` 热更新

### 10.2 生产环境（脚手架期 Docker Compose 方案）

- 单机或多机 Docker Compose 部署
- Nginx 反代（HTTPS + 静态资源 + WS sticky session）
- 镜像标签：`helpplay/{service}:{version}`
- 配置：`.env.production`（不入 git，部署时注入）
- 健康探针：`/health`（liveness） + `/ready`（readiness）
- **灰度 / 扩容**：手动起多实例 + Nginx upstream 加节点

### 10.3 迁移 k8s 路径（预留）

- 所有镜像已按 12-factor + k8s-ready 标准构建
- 预置 `k8s/` 目录：Deployment / Service / HPA / Ingress / ConfigMap / Secret 模板
- 日活起量后（预估 5w+ DAU）启动迁移，副本数由 HPA 自动管理

## 11. CI/CD

### 11.1 流水线（GitHub Actions）

| Job | 触发 | 步骤 |
|---|---|---|
| **lint-typecheck** | PR / push | pnpm install → ESLint → tsc --noEmit |
| **unit-test** | PR / push | Jest + 覆盖率 ≥ 80% |
| **build** | PR / push | 各 app 独立 build（按 paths-filter 触发） |
| **docker-build** | push main / release | 构建 + push 镜像到 GHCR |
| **e2e**（可选） | PR | supertest + k6 基线场景 |
| **miniprogram-preview** | push | miniprogram-ci 自动上传预览版 + 二维码 |

### 11.2 分支保护

- `main` 分支保护：必须通过所有必填 CI + 1 人 review
- 禁止直接 push `main`
- 禁止 force push

## 12. 开发规范

完整规范见 [`CLAUDE.md`](../../../CLAUDE.md)。

核心摘要：
- TypeScript strict mode
- ESLint + Prettier + Husky + lint-staged
- Conventional Commits（feat / fix / docs / refactor / test / chore / perf / ci）
- 单文件 ≤ 400 行（硬上限 800）、单函数 ≤ 50 行
- 不可变数据默认（immutable patterns）
- 测试覆盖率 ≥ 80%
- 所有接口必须有 Swagger 注解

## 13. 风险与缓解

| 风险 | 影响 | 缓解措施 |
|---|---|---|
| 无 k8s，高并发大促峰值扛不住 | 高 | 预先多开实例 + Nginx 负载 + 多级限流 + 排队降级；达到 5w DAU 启动 k8s 迁移 |
| 10 个微服务初期开发复杂度高 | 中 | 脚手架统一抽象（libs/*），业务代码不重复造轮；单人可先聚焦 MVP 微服务 |
| 跨服务数据一致性（订单 / 支付 / 评价） | 高 | 强制幂等 + 分布式锁 + 事件溯源；关键流程走 Saga 模式 |
| 微信小程序原生技术栈限制 | 中 | 共享逻辑抽到 `miniprogram-shared`；TypeScript 类型通过 `libs/shared-types` 与后端打通 |
| 腾讯云 COS 成本失控 | 低 | 开启生命周期规则（冷归档）+ 监控流量告警；图片走 CDN + 多级压缩 |
| 视觉设计滞后影响体验 | 中 | 脚手架期明确"占位主题"边界；UI/UX 专项阶段独立推进 |

## 14. 后续迭代路线图（脚手架期完成后）

| 阶段 | 目标 | 预估周期 |
|---|---|---|
| **M1 脚手架期**（本期） | 代码骨架 + 基础设施 + CI + 规范 | 1 周 |
| **M2 UI/UX 专项** | 品牌 → 设计 token → 高保真 | 2 周 |
| **M3 MVP 业务** | 用户 / 服务 / 订单 / 支付闭环 | 3-4 周 |
| **M4 完整功能** | 地陪 / 应急 / 评价 / 位置共享 | 3-4 周 |
| **M5 运营后台** | PC 后台完整功能 + 数据统计 | 2 周 |
| **M6 压测 + 上线** | 压测调优 + 灰度发布 | 1-2 周 |

## 15. 验收标准（脚手架期）

脚手架期完成时，应满足：

- [ ] `pnpm install` 一次通过，所有依赖锁定
- [ ] `pnpm dev:infra` + `pnpm dev:all` 本地跑通，所有 10 个微服务 + WS 网关 + 前端骨架启动无错
- [ ] 各服务 `/health` 返回 200、`/metrics` 有数据、`/api-docs` 可访问
- [ ] 网关 `/docs` 聚合所有服务 Swagger，Authorize 按钮工作
- [ ] 一个端到端的 demo 请求（小程序 `wx.login` → 网关 → user-service → 返回 JWT）可成功
- [ ] Jaeger 可看到完整调用链路
- [ ] Prometheus 抓到各服务指标
- [ ] GitHub Actions 所有 workflow 可在 PR 上跑通
- [ ] `CLAUDE.md` / `README.md` / 本文档完整
- [ ] 覆盖率配置生效（即使测试为空，阈值已定义）
- [ ] `.env.example` 列出所有必需环境变量
- [ ] Git commit 历史符合 Conventional Commits

---

## 附录 A：端口规划（开发）

| 服务 | 端口 |
|---|---|
| gateway | 3000 |
| ws-gateway | 3001 |
| user-service | 3010 |
| escort-service | 3011 |
| service-booking-service | 3012 |
| order-service | 3013 |
| payment-service | 3014 |
| emergency-service | 3015 |
| evaluation-service | 3016 |
| data-analysis-service | 3017 |
| common-service | 3018 |
| admin-web | 5173（Vite） |
| MongoDB | 27017 |
| Redis | 6379 |
| RabbitMQ | 5672 / 15672 |
| Prometheus | 9090 |
| Grafana | 3100 |
| Jaeger | 16686 |
| Loki | 3101 |
| mongo-express | 8081 |

## 附录 B：默认环境变量（`.env.example` 要点）

```bash
# 环境
NODE_ENV=development
APP_ENV=dev

# Gateway
GATEWAY_PORT=3000
INTERNAL_TOKEN=replace-me-32-bytes

# MongoDB
MONGO_URI=mongodb://localhost:27017

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# RabbitMQ
RABBITMQ_URL=amqp://guest:guest@localhost:5672

# JWT
JWT_SECRET=replace-me
JWT_ACCESS_TTL=2h
JWT_REFRESH_TTL=7d

# 微信小程序
WX_MINIPROGRAM_APPID=placeholder
WX_MINIPROGRAM_SECRET=placeholder

# 微信支付（Mock / 真实切换）
WX_PAY_MOCK=true
WX_PAY_MCH_ID=
WX_PAY_API_KEY=

# 腾讯云 COS
COS_SECRET_ID=
COS_SECRET_KEY=
COS_REGION=ap-guangzhou
COS_BUCKET=helpplay-dev-xxxxxx

# 可观测
JAEGER_ENDPOINT=http://localhost:14268/api/traces
LOKI_URL=http://localhost:3101
```

## 附录 C：参考资料

- 业务需求原稿：[`docs/requirements/地陪服务平台项目需求.docx`](../../requirements/地陪服务平台项目需求.docx)
- 原型（信息架构参考）：[`docs/prototype/原型参考.html`](../../prototype/原型参考.html)
