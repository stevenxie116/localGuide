# CLAUDE.md — helpplay 项目规范

> 本文件由项目作者"星野"维护，面向**所有协作者**。
> AI 助手（Claude Code / Copilot / Cursor 等）在本仓库工作时必须严格遵循本文档。
>
> **优先级**： ~/.claude 全局指令> 本文件 > 默认系统行为。
> 本文件与全局指令冲突时以本文件为准；未覆盖的部分遵循全局指令。

---

## 1. 项目简介

- **项目名**：helpplay（地陪服务平台）
- **目标用户**：C 端游客（含老头用户、亲子家庭、独行女性、商务人士等）
- **业务目标**：提供 10 项标准化地陪服务的线上预订 / 匹配 / 履约 / 应急响应闭环
- **规模目标**：初期 1w+ DAU，终局 10w+ DAU
- **核心原则**：**安心、专业、贴心**
- **详细设计**：[`docs/superpowers/specs/2026-04-22-scaffold-design.md`](docs/superpowers/specs/2026-04-22-scaffold-design.md)

## 2. 技术栈（全部已锁定）

### 2.1 后端

| 组件 | 版本 / 选型 |
|---|---|
| 运行时 | Node.js ≥ 20.x LTS |
| 语言 | TypeScript 5.x（strict mode） |
| Web 框架 | NestJS 10 + **Fastify adapter** |
| 包管理 | **pnpm 9.x**（monorepo workspaces） |
| 主数据库 | MongoDB 7.x（ODM：Mongoose） |
| 缓存 | Redis 7.x（客户端：ioredis） |
| 消息队列 | RabbitMQ 3.x |
| 长连接 | Socket.io + @socket.io/redis-adapter |
| 对象存储 | 腾讯云 COS（cos-nodejs-sdk-v5） |
| 验证 | class-validator + class-transformer |
| 文档 | @nestjs/swagger（**强制**） |
| 测试 | Jest + supertest |
| 日志 | Winston + daily-rotate-file |
| 监控 | Prometheus + Grafana + Jaeger + Loki |

### 2.2 前端

| 端 | 技术栈 |
|---|---|
| 用户端 / 服务端小程序 | **微信原生**（WXML + WXSS + TypeScript）+ miniprogram-ci |
| 小程序 UI 库 | TDesign MiniProgram |
| 小程序状态管理 | mobx-miniprogram + mobx-miniprogram-bindings |
| PC 后台 | Vue 3 + Vite 5 + TypeScript + Element Plus + Pinia + Vue Router 4 |
| PC 后台 HTTP | axios + 统一拦截器 |

### 2.3 基础设施

| 组件 | 选型 |
|---|---|
| 代码托管 | GitHub |
| CI/CD | GitHub Actions |
| 容器 | Docker（镜像 k8s-ready） |
| 编排 | Docker Compose（脚手架期 + 生产）；k8s 预留 |
| 反代 | Nginx |
| 压测 | k6 |

### 2.4 禁止事项

- ❌ 不引入 uni-app / Taro / 小程序云开发（小程序必须原生）
- ❌ 不使用 Express 裸框架（统一走 NestJS）
- ❌ 不直接使用 `mongoose.connect` 裸连；走 `libs/mongo` 封装
- ❌ 不在业务代码中写死配置项；走 `libs/config`（@nestjs/config + joi）
- ❌ 不用 `any` 类型逃避 TS 检查（必须用时加注释说明原因）
- ❌ 不在后端存大文件 / 图片字节流；一律走 COS 直传

## 3. 代码规范

### 3.1 通用规范

- **TypeScript strict mode**：`strict: true`、`noUncheckedIndexedAccess: true`
- **不可变优先**：始终返回新对象，不直接 mutate 入参（Mongoose document 除外）
- **单文件 ≤ 400 行**，硬上限 800 行；超了就拆模块
- **单函数 ≤ 50 行**，职责单一
- **嵌套 ≤ 4 层**，深了用 early return
- **命名**：
  - 变量 / 函数：`camelCase`
  - 类 / 接口 / 类型 / 枚举：`PascalCase`
  - 常量：`UPPER_SNAKE_CASE`
  - 文件：`kebab-case.ts`（NestJS 约定：`user.service.ts` / `user.controller.ts`）
- **禁用 `console.log`**：用 `libs/logger` 注入的 logger
- **禁用中文变量名 / 函数名**，术语保留英文；**注释、错误消息可用中文**
- **异步逻辑必须处理超时 / 失败 / 重试 / 降级**，不允许只写 happy path

### 3.2 后端 NestJS 规范

- **模块边界**：每个微服务下按 `users / orders / evaluations` 分 Module，每个 Module 下必有 `xxx.module.ts / xxx.controller.ts / xxx.service.ts`
- **Controller 只做路由 + 参数校验 + 调用 Service**，不含业务逻辑
- **Service 层承载业务逻辑**，可拆 `xxx.service.ts` + `xxx.repository.ts`
- **Repository 负责数据访问**，继承 `libs/mongo` 的 `BaseRepository<T>`
- **DTO 分层**：
  - `xxx.request.dto.ts` — 入参（class-validator + @ApiProperty）
  - `xxx.response.dto.ts` — 出参（@ApiProperty）
  - `xxx.entity.ts` — 数据库 schema
- **装饰器**：
  - 所有 Controller 方法 **必须** 挂 `@ApiOperation` + `@ApiResponse`
  - 需要鉴权的路由 **必须** 挂 `@ApiBearerAuth` + `@UseGuards(JwtAuthGuard)`
  - 角色限制：`@Roles('admin', 'operator')`
- **错误抛出**：用 `libs/exceptions` 定义的 `BusinessException`，禁止直接 `throw new Error()`

### 3.3 响应格式（强制）

```ts
// 成功
{ code: 0, message: 'ok', data: T, requestId: string }

// 失败
{
  code: number,                    // HTTP 风格数值码（如 40001 / 50003）
  errorCode: string,               // 业务码 {SERVICE}.{MODULE}.{CODE}
  message: string,                 // 用户可读
  requestId: string,
  timestamp: number
}
```

由全局 `ResponseInterceptor` + `HttpExceptionFilter` 兜底，业务代码 **直接返回 data**，不要手动包 envelope。

### 3.4 错误码规范

- 格式：`{SERVICE}.{MODULE}.{CODE_NAME}`
- 示例：`USER.AUTH.TOKEN_EXPIRED` / `ORDER.BOOKING.SLOT_UNAVAILABLE` / `PAYMENT.WECHAT.SIGN_INVALID`
- 在 `libs/exceptions/src/codes.ts` 统一枚举，**禁止** 业务代码里直接写字符串

### 3.5 小程序规范

- **页面文件**：`pages/{name}/{name}.{ts,wxml,wxss,json}`
- **组件文件**：`components/{name}/{name}.{ts,wxml,wxss,json}`
- **禁止** 在 page / component 中直接 `wx.request`，必须走 `miniprogram-shared/request`
- **禁止** 在 page / component 中直接存储 token，必须走 `miniprogram-shared/auth`
- **TypeScript strict** 模式，`tsconfig` 继承根 `tsconfig.base.json`
- **样式**：优先使用 `libs/design-tokens` 转换产物（`miniprogram.wxss`），禁止写死颜色 / 字号
- **分包**：主包只放首页 + 登录，其他页面按业务分 subpackage（应急 / 订单 / 个人中心等）

### 3.6 PC 后台规范

- **目录**：`src/{views,components,composables,stores,api,router,utils,types}`
- **页面**：`views/{module}/{PageName}.vue`
- **状态管理**：业务状态用 Pinia（按模块拆 store），组件内状态用 `ref` / `reactive`
- **API 调用**：`api/{module}.ts` 导出函数，不在组件里写 axios
- **样式**：Tailwind（可选）+ SCSS；颜色 / 间距走 design tokens

### 3.7 测试规范

- **覆盖率**：≥ 80%（分支 / 行 / 函数 / 语句）
- **测试类型**：
  - 单元测试：`*.spec.ts`（与源文件同目录）
  - 集成测试：`test/integration/*.e2e-spec.ts`
  - 压测：`scripts/loadtest/*.js`
- **TDD**：新功能 / bugfix 先写测试（RED → GREEN → REFACTOR）
- **测试数据**：使用 `@faker-js/faker` 生成，不写死真实手机号 / 身份证
- **Mock**：外部依赖（微信接口、支付、短信）必须 mock，禁止真实调用

## 4. 开发规范

### 4.1 开发流程

1. **接需求 / Issue** → 在 GitHub 创建 issue，贴 **需求文档章节链接**
2. **拉分支**：`feat/<issue-id>-<短描述>` 或 `fix/<issue-id>-<短描述>`
3. **TDD 实现**（RED → GREEN → REFACTOR）
4. **本地自检**：
   - `pnpm lint` 通过
   - `pnpm typecheck` 通过
   - `pnpm test` 通过（含覆盖率）
   - `pnpm build` 通过
5. **新增接口同步补 Swagger**（@ApiOperation / @ApiResponse / @ApiProperty）
6. **本地跑通** `pnpm dev:all`，无错启动
7. **提交**（Conventional Commits，见 §5）
8. **推送 + 开 PR**，填写 PR 模板
9. **CI 全绿** + **至少 1 人 review** 后合入 main
10. **合入后自动触发** 部署 / 镜像构建

### 4.2 分支策略

| 分支 | 用途 | 规则 |
|---|---|---|
| `main` | 可上线的代码 | 保护分支，禁止直接 push / force push，必须走 PR |
| `feat/xxx` | 新功能 | 从 main 切出，合入 main 后删除 |
| `fix/xxx` | bug 修复 | 同上 |
| `hotfix/xxx` | 线上紧急修复 | 从 main 切出，合入 main 后同步到其他长期分支 |
| `refactor/xxx` | 重构 | 不带业务改动；纯重构 |
| `chore/xxx` | 构建 / CI / 文档等杂项 | — |
| `release/x.y.z` | 版本发布 | 打 tag 时使用 |

**长期分支**：仅 `main`。不使用 GitFlow 的 `develop`。

### 4.3 PR 规范

- **标题**：Conventional Commits 格式，`<type>(<scope>): <description>`
- **描述**（模板）：
  ```markdown
  ## 背景
  关联 issue：#xx
  
  ## 改动
  - xxx
  - xxx
  
  ## 测试
  - [ ] 单元测试
  - [ ] 集成测试
  - [ ] 本地跑通
  
  ## 影响范围
  - [ ] 有数据库 schema 变更（附迁移脚本）
  - [ ] 有接口变更（附 Swagger 截图 / OpenAPI diff）
  - [ ] 有环境变量变更（更新 .env.example）
  - [ ] 有 breaking change
  
  ## 截图（若涉及 UI）
  ```
- **大小**：一个 PR 最好 < 400 行 diff，超了考虑拆分
- **Review**：至少 1 人 approve；涉及安全 / 支付 / 数据库 schema 必须 @相关负责人
- **禁止**：合 PR 前 force push、合入未通过 CI 的 PR、跳过 review

### 4.4 安全规范

- **密钥管理**：
  - `.env*` 文件绝不入 git（除 `.env.example`）
  - 生产密钥通过 CI secrets / 部署平台注入
  - 开发密钥在团队密码管理工具流转
- **鉴权接口**：必须校验**身份 + 权限**，不能只校验是否登录
- **输入校验**：所有外部入参（HTTP / MQ / WS）走 class-validator，拒绝裸信任
- **敏感数据**：手机号 / 身份证 / 支付数据 AES-256 存库 + SHA256 哈希索引
- **Webhook**：签名 + 时间戳 + nonce 三重校验，Redis 防重放
- **限流**：登录 / 验证码 / 支付 / 应急高风险接口额外加接口级限流
- **CORS**：白名单模式，禁止 `*`
- **生产环境**：关闭 Swagger（或 basic-auth）/ debug / 错误堆栈暴露
- **发现安全问题**：**立即停止工作 → 告知项目负责人 → 等待指示**，不自行修复

### 4.5 性能规范

- **查询必走索引**，新增 Controller 必写对应索引脚本（`scripts/seed/indexes.ts`）
- **禁止** Mongo 深分页（skip + limit）；用游标分页
- **禁止** 循环中 `await` 数据库调用；批量查用 `$in` 或 `Promise.all`
- **缓存**：读多写少的场景默认挂 `@Cacheable`，写操作后立即失效缓存
- **分布式锁**：涉及订单 / 支付 / 库存的写接口必须加 `@DistributedLock`
- **幂等**：所有写接口支持 `Idempotency-Key` 头（支付 / 下单 / 退款强制）
- **异步削峰**：非实时任务（消息推送、统计埋点、日志审计）走 RabbitMQ
- **长连接**：WebSocket 心跳 30s，超时断开；服务端主动关闭空闲连接

### 4.6 环境变量规范

- 在 `.env.example` 中列出所有必需变量 + 示例值 + 注释
- `libs/config` 用 joi 校验启动时必需项，缺失立即 crash
- 命名：`UPPER_SNAKE_CASE`，按服务前缀分组（`USER_XXX` / `ORDER_XXX`）
- 敏感项（SECRET / KEY / PASSWORD）不打印到日志

### 4.7 数据库 schema 变更

- schema 变更走 **迁移脚本**：`scripts/migrations/YYYYMMDD-HHmm-<desc>.ts`
- 迁移必须**可回滚**（`up` + `down`）
- 涉及大表（> 100w 行）必须**分批执行**，不锁表
- 生产执行前**必须**在 staging 环境演练

## 5. Git 规范

### 5.1 Commit Message 格式（Conventional Commits）

```
<type>(<scope>): <subject>

[<body>]

[<footer>]
```

**type**（必填）：

| type | 用途 |
|---|---|
| `feat` | 新功能 |
| `fix` | bug 修复 |
| `docs` | 文档（README / 注释 / Swagger） |
| `style` | 代码风格（格式化 / 空格），不影响运行 |
| `refactor` | 重构（非新功能非修复） |
| `perf` | 性能优化 |
| `test` | 测试新增 / 修改 |
| `chore` | 构建 / 工具 / 依赖 / 配置 |
| `ci` | CI 流水线调整 |
| `build` | 打包 / 构建系统调整 |
| `revert` | 回滚之前的 commit |

**scope**（选填）：影响范围，如 `user` / `order` / `gateway` / `miniprogram-user` / `admin-web` / `infra` / `docker`

**subject**（必填）：
- 一句话说明改动（**中文**，对人类友好）
- 不超过 50 字
- 句末不加句号

**body**（选填）：展开说明 **WHY**（为什么这么改），不复述 WHAT（代码本身已经说明）

**footer**（选填）：
- `BREAKING CHANGE: <说明>` — 破坏性变更
- `Closes #123` / `Refs #456` — 关联 issue

#### 示例

```
feat(user): 增加微信小程序 code2session 登录接口

- 接入微信 auth.code2session 换 openid + unionid
- 首次登录自动注册 user，返回 JWT access + refresh
- 对应需求文档 §6.1.1

Closes #12
```

```
fix(order): 修复并发创建订单产生重复订单号的问题

使用 Redlock 锁住 userId + serviceId + timeslot 三元组，
避免瞬时重复点击"立即预订"产生幻影订单。

Refs #45
```

```
refactor(cache): 将 L1 缓存从 node-cache 切换到 lru-cache

lru-cache 在 10w+ key 场景下内存占用降低 40%，
且支持 maxAge + ttlAutopurge，符合高并发场景需求。
```

### 5.2 Commit 禁止事项

- ❌ **不得追加** `Co-Authored-By: Claude / AI / Copilot` 等 AI 署名
- ❌ **不得追加** `🤖 Generated with ...` 等 AI 标记
- ❌ **不得使用** `git commit --amend` 修改已推送的 commit（本地未推送可以 amend）
- ❌ **不得使用** `git push --force` 到 main / 共享分支
- ❌ **不得跳过** pre-commit / commit-msg / pre-push 钩子（`--no-verify` 禁用）
- ❌ **不得提交** `.env` / `node_modules/` / `dist/` / IDE 配置 / 密钥文件
- ❌ **不得合并** 未通过 CI 的 PR
- ❌ **不得在同一个 commit** 混入多个无关改动（一次一件事）

### 5.3 Commit 粒度

- **一次提交做一件事**：feat + refactor + fix 分开
- **功能完整**：commit 本身应可编译、可测试通过；不提交"半成品"
- **提交频率**：推荐**至少每天 push 一次**，避免本地堆积大量未推送 commit

### 5.4 分支操作

- **拉新分支**：`git checkout -b feat/<issue-id>-<desc>` 始终从最新 `main`
- **同步 main**：优先 `git rebase origin/main`（保持线性历史），冲突时再用 merge
- **合入 main**：只通过 PR + Squash and merge（保持 main 历史干净）
- **删除分支**：合入后删除远程分支，避免长期堆积

### 5.5 Tag 与版本

- **语义化版本**（SemVer）：`vMAJOR.MINOR.PATCH`
- **MVP 前**：`v0.x.y`（允许破坏性变更）
- **正式上线后**：`v1.0.0` 起步
- **打 tag**：
  ```bash
  git tag -a v0.1.0 -m "scaffolding release"
  git push origin v0.1.0
  ```

### 5.6 Git Hooks（Husky）

- **pre-commit**：lint-staged（ESLint + Prettier）
- **commit-msg**：commitlint（校验 Conventional Commits 格式）
- **pre-push**：运行单元测试（可按需改为 typecheck，避免推送过慢）

### 5.7 作者身份

本项目所有 commit 统一使用 **项目 git user** 身份提交：

```bash
git config user.name "星野"
git config user.email "haominxie581@gmail.com"
```

AI 助手代为 commit 时**继承项目身份**，不添加 AI 署名。

## 6. 文档规范

- **接口文档**：用 Swagger 装饰器就地写，`pnpm docs:openapi` 导出到 `docs/openapi/`
- **代码注释**：只写 WHY（为什么）；WHAT（做什么）用命名表达
- **README**：每个 `apps/*` 和重要 `libs/*` 下都要有 README，说明用途 / 启动方式 / 关键配置
- **设计文档**：放 `docs/superpowers/specs/YYYY-MM-DD-<topic>-design.md`
- **CODEMAP**：`doc-updater` agent 定期生成到 `docs/CODEMAPS/`

## 7. AI 协作规范

### 7.1 AI 助手必须遵守

1. **先读本文档**：在生成代码前必须扫描本文件
2. **优先中文回复**：除非代码 / 术语，正式回答使用中文
3. **最小改动**：不主动大规模重构，不主动替换技术栈
4. **发现安全问题立即停止**：按 §4.4 处理
5. **涉及 Redis / MQ / 分布式**：默认检查并发、一致性、幂等、锁、重试、限流
6. **新增接口必补 Swagger**
7. **写代码前先写 / 更新测试**（TDD）
8. **Commit 不加 AI 署名**
9. **复杂任务先出计划再动手**
10. **对不确定的实现方案主动发问**

### 7.2 AI 助手禁止行为

- ❌ 不引入本文档禁止的技术栈
- ❌ 不擅自修改 `package.json` 依赖版本
- ❌ 不擅自修改 `.env.example` 变量名（新增要提示）
- ❌ 不擅自修改 `docker-compose.*.yml` 核心配置
- ❌ 不擅自修改 `CLAUDE.md` / 设计文档 / 本规范

## 8. 关键参考

- 项目脚手架设计：[`docs/superpowers/specs/2026-04-22-scaffold-design.md`](docs/superpowers/specs/2026-04-22-scaffold-design.md)
- 原始需求文档：[`docs/requirements/地陪服务平台项目需求.docx`](docs/requirements/地陪服务平台项目需求.docx)
- 原型（仅信息架构）：[`docs/prototype/原型参考.html`](docs/prototype/原型参考.html)
- NestJS 官方文档：https://docs.nestjs.com/
- 微信小程序文档：https://developers.weixin.qq.com/miniprogram/dev/framework/
- TDesign 小程序：https://tdesign.tencent.com/miniprogram/overview
- 腾讯云 COS：https://cloud.tencent.com/document/product/436

---

**最后更新**：2026-04-22 by 星野
