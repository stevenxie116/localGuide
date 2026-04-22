# helpplay — 地陪服务平台

> 面向 C 端游客的标准化地陪服务平台，覆盖 10 项细分服务（全景路线、傍晚微醺、兴趣搭子、文化沉浸、城市摄影、亲子研学、银发陪伴、商务差旅、应急协助、夜间护送），打造"安心、专业、贴心"的地陪服务品牌。

- **项目阶段**：脚手架期（2026-04-22 启动）
- **目标规模**：初期 1w+ DAU，终局 10w+ DAU
- **作者**：星野

---

## 🚦 在开始之前必读

- 📘 **开发规范**：[CLAUDE.md](CLAUDE.md) — 技术栈、代码规范、开发流程、Git 规范
- 🏗️ **脚手架设计**：[docs/superpowers/specs/2026-04-22-scaffold-design.md](docs/superpowers/specs/2026-04-22-scaffold-design.md)
- 📑 **业务需求**：[docs/requirements/地陪服务平台项目需求.docx](docs/requirements/地陪服务平台项目需求.docx)
- 🎨 **原型参考（仅信息架构，不含视觉）**：[docs/prototype/原型参考.html](docs/prototype/原型参考.html)

## 🧩 技术栈速览

| 层 | 技术 |
|---|---|
| 后端 | Node.js 20+ / TypeScript 5 / NestJS 10 + Fastify |
| 数据 | MongoDB 7 / Redis 7 / RabbitMQ 3 / 腾讯云 COS |
| 小程序 | 微信原生（WXML/WXSS/TS）+ TDesign MiniProgram |
| PC 后台 | Vue 3 + Vite + Element Plus + Pinia |
| 基础设施 | Docker Compose / Nginx / GitHub Actions |
| 监控 | Prometheus / Grafana / Jaeger / Loki |

## 📂 目录结构

```
helpplay/
├── apps/                 # 可独立部署应用（10+ 微服务 + 3 前端）
├── libs/                 # 后端共享能力库
├── miniprogram-shared/   # 两个小程序共享代码
├── docker/               # 开发 / 生产编排
├── scripts/              # 运维 / 压测 / 种子数据
├── docs/                 # 设计文档 / 需求 / 原型 / OpenAPI
├── nginx/                # 生产反代配置
├── k8s/                  # k8s 模板（预留）
├── .github/workflows/    # CI 流水线
├── CLAUDE.md             # 开发规范（必读）
└── README.md
```

## 🛠️ 本地开发（脚手架期完成后可用）

```bash
# 1. 安装依赖
pnpm install

# 2. 启动基础设施（Mongo + Redis + RabbitMQ + 管理 UI）
pnpm dev:infra

# 3. 启动监控栈（可选）
pnpm dev:observability

# 4. 启动所有后端微服务
pnpm dev:all

# 5. 启动 PC 后台
pnpm --filter admin-web dev

# 6. 小程序
# 用微信开发者工具打开 apps/miniprogram-user
```

## 🧪 Plan A 端到端验证

脚手架 Plan A 完成后，按下列步骤可端到端跑通 wx.login → JWT → /me：

```bash
# 1. 起基础设施
pnpm dev:infra

# 2. 启动 user-service 和 gateway（两个终端）
pnpm --filter @helpplay/user-service start:dev
pnpm --filter @helpplay/gateway start:dev

# 3. 登录（mock code2session）
curl -X POST http://localhost:3000/auth/login/wechat \
  -H 'Content-Type: application/json' \
  -d '{"code":"testcode"}'

# 4. 拿返回的 accessToken 访问 /me
curl http://localhost:3000/api/user-service/users/me \
  -H "Authorization: Bearer <accessToken>"
```

期望返回统一响应格式 `{ code: 0, data: {...}, requestId: '...' }`。

### Plan A 验收清单

- [x] `pnpm install` 一次通过
- [ ] `pnpm dev:infra` 4 个容器 healthy（待 Docker 可用后验证）
- [x] `pnpm lint` / `pnpm typecheck` / `pnpm test` 全绿
- [ ] user-service 和 gateway 本地可启动，`/health` 返回 200（待 Docker 可用后验证）
- [ ] `POST /auth/login/wechat` 返回 accessToken（待 Docker 可用后验证）
- [ ] 带 token 访问 `GET /api/user-service/users/me` 返回统一响应（待 Docker 可用后验证）
- [ ] 不带 token 访问返回 401 + 错误码 `COMMON.UNAUTHORIZED`（待 Docker 可用后验证）
- [ ] 访问 `http://localhost:3010/api-docs` 和 `http://localhost:3000/api-docs` 有 Swagger UI（待 Docker 可用后验证）
- [x] Husky pre-commit / commit-msg 钩子生效（尝试提交非 Conventional Commits 格式会被拒）
- [x] GitHub Actions workflow 文件语法正确（`.github/workflows/ci.yml` 已创建）

## 🧪 Plan B 验证

Plan B 完成 8 个业务微服务骨架 + gateway 路由扩展 + 通用 Dockerfile。验证：

```bash
# 1. 安装依赖
pnpm install

# 2. 构建全部（9 个微服务 + gateway）
pnpm build

# 3. 类型检查
pnpm typecheck

# 4. 启动某个新服务（示例：escort-service）
pnpm --filter @helpplay/escort-service start:dev

# 5. 验证 /health
curl http://localhost:3011/health
# 期望：{"code":0,"message":"ok","data":{"status":"ok"},"requestId":"..."}
```

### Plan B 验收清单

- [x] 8 个业务微服务（escort / service-booking / order / payment / emergency / evaluation / data-analysis / common）全部 build 通过
- [x] gateway 路由扩展至 `api/<svc-kebab>/*` 全部 8 条（共 9 条含 user-service）
- [x] `libs/config/src/env.schema.ts` 和 `.env.example` 同步扩展 8 组 PORT/URL/DB
- [x] 通用 `docker/Dockerfile.service` 支持 `ARG APP_NAME` 构建任意微服务
- [ ] 任一服务本地 `start:dev` + `curl /health` 返回 200（待 Docker / 本地 Mongo 可用后验证）
- [ ] `docker build --build-arg APP_NAME=<svc>` 构建成功（待 Docker 可用后验证）

---

## 🌐 主要访问入口（开发环境）

| 入口 | 地址 |
|---|---|
| API 网关 | http://localhost:3000 |
| Swagger 聚合 | http://localhost:3000/docs |
| Grafana | http://localhost:3100 |
| Jaeger | http://localhost:16686 |
| RabbitMQ 管理 | http://localhost:15672 |
| Mongo Express | http://localhost:8081 |

完整端口清单见设计文档 [附录 A](docs/superpowers/specs/2026-04-22-scaffold-design.md#附录-a端口规划开发)。

## 📆 迭代路线图

| 阶段 | 目标 | 状态 |
|---|---|---|
| **M1** 脚手架期 | 代码骨架 + 基础设施 + CI + 规范 | 🟡 进行中 |
| **M2** UI/UX 专项 | 品牌 → 设计 token → 高保真 | ⚪ 待启动 |
| **M3** MVP 业务 | 用户 / 服务 / 订单 / 支付闭环 | ⚪ 待启动 |
| **M4** 完整功能 | 地陪 / 应急 / 评价 / 位置共享 | ⚪ 待启动 |
| **M5** 运营后台 | PC 后台完整功能 + 数据统计 | ⚪ 待启动 |
| **M6** 压测 + 上线 | 压测调优 + 灰度发布 | ⚪ 待启动 |

## 🔐 贡献规范

请在提交任何代码前阅读 [CLAUDE.md](CLAUDE.md)，尤其注意：

- ✅ Conventional Commits 提交格式
- ✅ TDD 优先（覆盖率 ≥ 80%）
- ✅ 所有接口同步补 Swagger
- ✅ 涉及 Redis / MQ / 分布式默认检查并发 / 幂等 / 锁 / 限流
- ❌ **Commit 禁止追加** `Co-Authored-By / AI 署名`
- ❌ **禁止**直接 push `main` / `--no-verify` 跳过钩子

## 📜 License

私有项目，未经授权不得传播。
