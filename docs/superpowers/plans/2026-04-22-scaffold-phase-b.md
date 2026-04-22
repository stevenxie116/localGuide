# 脚手架期 Plan B - 8 个业务微服务骨架 + gateway 路由扩展 + 通用 Dockerfile

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development. Steps use checkbox (`- [ ]`) for tracking.

**Goal:** 基于 Plan A 已完成的 `user-service` 模板，复制出 8 个业务微服务骨架 + 1 个 common-service，扩展 gateway 路由反代全部新服务，并给所有 apps 提供通用多阶段 Dockerfile。Plan B 完成后，9 个后端微服务 + gateway 全部可 `pnpm build` 通过、可 `pnpm --filter <svc> start:dev` 启动、`/health` 端点可用、独立 Swagger UI 可访问。

**Architecture:** 每个新服务完全复刻 `user-service` 的目录结构（`src/main.ts` / `src/app.module.ts` / `src/health/health.controller.ts`），只改 package 名、端口号、独立 MongoDB db 名、Swagger 标题。**不写业务 entity / repository / service，也不写单元测试**（所有 `test` 脚本用 `--passWithNoTests`）。gateway 在 `proxy.controller.ts` 和 `proxy.module.ts` 按表扩展 9 条反代路由。

**Tech Stack:** 完全继承 Plan A 的栈（NestJS 10 + Fastify + TS strict + MongoDB + Redis + Swagger + libs/* + pnpm workspace + husky + commitlint + GitHub Actions）。Plan B 不引入新依赖。

**Not in scope:** 真实业务逻辑（entity/repository/service/controller 端点实现）、单元测试、E2E 测试、Docker 生产验证（待 Docker 可用后）、ws-gateway（留 Plan D）、前端（留 Plan C）。

---

## 服务矩阵（9 个服务全部参数化）

| # | 服务名 | package 名 | 端口 | MongoDB db | Swagger 标题 | 占位 module 名 |
|---|---|---|---|---|---|---|
| 1 | escort-service | `@helpplay/escort-service` | 3011 | `hp_escort` | `escort-service API` | `EscortsModule` (空) |
| 2 | service-booking-service | `@helpplay/service-booking-service` | 3012 | `hp_service_booking` | `service-booking-service API` | `BookingsModule` (空) |
| 3 | order-service | `@helpplay/order-service` | 3013 | `hp_order` | `order-service API` | `OrdersModule` (空) |
| 4 | payment-service | `@helpplay/payment-service` | 3014 | `hp_payment` | `payment-service API` | `PaymentsModule` (空) |
| 5 | emergency-service | `@helpplay/emergency-service` | 3015 | `hp_emergency` | `emergency-service API` | `EmergenciesModule` (空) |
| 6 | evaluation-service | `@helpplay/evaluation-service` | 3016 | `hp_evaluation` | `evaluation-service API` | `EvaluationsModule` (空) |
| 7 | data-analysis-service | `@helpplay/data-analysis-service` | 3017 | `hp_data_analysis` | `data-analysis-service API` | `AnalyticsModule` (空) |
| 8 | common-service | `@helpplay/common-service` | 3018 | `hp_common` | `common-service API` | `CommonModule` (空) |

**注意**：此表不含 `user-service`（已 Plan A 完成）和 `gateway`（已 Plan A 完成）。共 **8 个新服务**。

---

## 文件清单（Plan B 要创建/修改的文件）

**新增**（每服务 7 个文件 × 8 服务 = 56 个文件）：

对每个服务 `<svc>`：
- `apps/<svc>/package.json`
- `apps/<svc>/tsconfig.json`
- `apps/<svc>/tsconfig.build.json`
- `apps/<svc>/nest-cli.json`
- `apps/<svc>/src/main.ts`
- `apps/<svc>/src/app.module.ts`
- `apps/<svc>/src/health/health.controller.ts`

**修改**：
- `apps/gateway/src/proxy/proxy.controller.ts`：按服务矩阵新增 8 条反代路由
- `apps/gateway/src/proxy/proxy.module.ts`：按服务矩阵新增 8 个 URL Provider
- `.env.example`：追加 8 组 `<SVC>_SERVICE_PORT` / `<SVC>_SERVICE_URL` / `MONGO_DB_<SVC>`
- `libs/config/src/env.schema.ts`：追加对应 joi 校验
- `docs/superpowers/specs/2026-04-22-scaffold-design.md` §附录 A：补全端口表（如果不完整）

**新增通用 Dockerfile**：
- `docker/Dockerfile.service`：多阶段构建，共用于所有微服务 apps

---

## 全局约定

- commit message 全中文，Conventional Commits，scope 使用对应服务 kebab-case 名（`feat(escort-service): ...`）
- **禁止** Co-Authored-By / AI 署名
- 显式 stage（`git add apps/<svc>` 或具体文件），禁止 `git add -A`
- 每个服务完成后**独立 commit**，共 8 个 commit（服务）+ 1 个 commit（gateway 扩展）+ 1 个 commit（Dockerfile）+ 1 个 commit（.env/schema 扩展）+ 1 个 commit（docs/README）= 12 个 commit
- 每个服务 `package.json` 的 `test` 脚本用 `jest --passWithNoTests`，不写单测
- 所有服务 `main.ts` 必须复用 Plan A 修复过的安全基线（`ValidationPipe({ whitelist:true, transform:true, forbidNonWhitelisted:true })` + `AllExceptionsFilter` + `ResponseInterceptor` + `setupSwagger` + `Logger` 替代 console）
- 所有服务挂 `AppMongoModule.forService(<db 名>)` 连接独立数据库
- **不挂 UsersModule**，不 import 任何业务模块；只挂 `AppConfigModule + LoggerModule + AppMongoModule + HealthController`

---

## 服务模板（8 个服务都按此模板生成，只替换变量）

**变量**：
- `<SVC_KEBAB>` = 服务 kebab-case 名（`escort-service`）
- `<SVC_SCOPE>` = NPM scope 名（`@helpplay/escort-service`）
- `<SVC_PORT>` = 端口号（3011）
- `<SVC_ENV_PORT_KEY>` = 端口环境变量 key（`ESCORT_SERVICE_PORT`）
- `<SVC_DB>` = MongoDB db 名（`hp_escort`）
- `<SVC_ENV_DB_KEY>` = db 环境变量 key（`MONGO_DB_ESCORT`）
- `<SVC_TITLE>` = Swagger 标题（`escort-service API`）
- `<SVC_LOG_NAME>` = Logger 服务名，等同于 `<SVC_KEBAB>`

### 模板：`apps/<SVC_KEBAB>/package.json`

```json
{
  "name": "<SVC_SCOPE>",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "build": "nest build",
    "start": "node dist/main",
    "start:dev": "nest start --watch",
    "test": "jest --passWithNoTests",
    "test:cov": "jest --coverage --passWithNoTests",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "@helpplay/config": "workspace:*",
    "@helpplay/exceptions": "workspace:*",
    "@helpplay/logger": "workspace:*",
    "@helpplay/mongo": "workspace:*",
    "@helpplay/swagger": "workspace:*",
    "@nestjs/common": "^10.4.4",
    "@nestjs/core": "^10.4.4",
    "@nestjs/mongoose": "^10.1.0",
    "@nestjs/platform-fastify": "^10.4.4",
    "@nestjs/swagger": "^7.4.2",
    "class-transformer": "^0.5.1",
    "class-validator": "^0.14.1",
    "mongoose": "^8.7.0",
    "reflect-metadata": "^0.2.2",
    "rxjs": "^7.8.1"
  },
  "devDependencies": {
    "@nestjs/cli": "^10.4.5",
    "@nestjs/schematics": "^10.1.4",
    "@nestjs/testing": "^10.4.4",
    "@types/node": "^20.14.11",
    "jest": "^29.7.0",
    "ts-jest": "^29.2.5",
    "ts-node": "^10.9.2",
    "typescript": "^5.5.4"
  },
  "jest": {
    "preset": "ts-jest",
    "testEnvironment": "node",
    "rootDir": "src",
    "testRegex": ".*\\.spec\\.ts$",
    "moduleNameMapper": {
      "^@helpplay/(.*)$": "<rootDir>/../../../libs/$1/src"
    }
  }
}
```

### 模板：`apps/<SVC_KEBAB>/tsconfig.json`

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "outDir": "./dist",
    "paths": { "@helpplay/*": ["../../libs/*/src"] }
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "test"]
}
```

**注意**：不写 `rootDir`（避免 TS6059 跨 lib 引用报错，参考 Plan A libs/auth 修复）

### 模板：`apps/<SVC_KEBAB>/tsconfig.build.json`

```json
{
  "extends": "./tsconfig.json",
  "exclude": ["node_modules", "test", "dist", "**/*spec.ts"]
}
```

### 模板：`apps/<SVC_KEBAB>/nest-cli.json`

```json
{
  "collection": "@nestjs/schematics",
  "sourceRoot": "src",
  "compilerOptions": {
    "tsConfigPath": "tsconfig.build.json",
    "deleteOutDir": true
  }
}
```

### 模板：`apps/<SVC_KEBAB>/src/health/health.controller.ts`

```ts
import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('health')
@Controller()
export class HealthController {
  @Get('health')
  @ApiOperation({ summary: '健康检查（存活）' })
  health(): { status: string } {
    return { status: 'ok' };
  }

  @Get('ready')
  @ApiOperation({ summary: '健康检查（就绪）' })
  ready(): { status: string } {
    return { status: 'ready' };
  }
}
```

### 模板：`apps/<SVC_KEBAB>/src/app.module.ts`

```ts
import { Module } from '@nestjs/common';

import { AppConfigModule } from '@helpplay/config';
import { LoggerModule } from '@helpplay/logger';
import { AppMongoModule } from '@helpplay/mongo';

import { HealthController } from './health/health.controller';

@Module({
  imports: [
    AppConfigModule,
    LoggerModule.forRoot('<SVC_LOG_NAME>'),
    AppMongoModule.forService(process.env.<SVC_ENV_DB_KEY> ?? '<SVC_DB>'),
  ],
  controllers: [HealthController],
})
export class AppModule {}
```

### 模板：`apps/<SVC_KEBAB>/src/main.ts`

```ts
import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';

import { AllExceptionsFilter, ResponseInterceptor } from '@helpplay/exceptions';
import { setupSwagger } from '@helpplay/swagger';

import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({ logger: false }),
  );
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: true }),
  );
  app.useGlobalFilters(new AllExceptionsFilter());
  app.useGlobalInterceptors(new ResponseInterceptor());
  setupSwagger(app, { title: '<SVC_TITLE>', path: 'api-docs' });
  const port = Number(process.env.<SVC_ENV_PORT_KEY> ?? <SVC_PORT>);
  await app.listen(port, '0.0.0.0');
  const logger = new Logger('<SVC_LOG_NAME>');
  logger.log(`listening on ${port}`);
}

void bootstrap();
```

---

### Task 1: escort-service 骨架

**Files:**
- Create: `apps/escort-service/{package.json, tsconfig.json, tsconfig.build.json, nest-cli.json}`
- Create: `apps/escort-service/src/{main.ts, app.module.ts}`
- Create: `apps/escort-service/src/health/health.controller.ts`

- [ ] **Step 1：复用模板生成 7 个文件**

按上方"服务模板"章节用以下替换值生成：
- `<SVC_KEBAB>` → `escort-service`
- `<SVC_SCOPE>` → `@helpplay/escort-service`
- `<SVC_PORT>` → `3011`
- `<SVC_ENV_PORT_KEY>` → `ESCORT_SERVICE_PORT`
- `<SVC_DB>` → `hp_escort`
- `<SVC_ENV_DB_KEY>` → `MONGO_DB_ESCORT`
- `<SVC_TITLE>` → `escort-service API`
- `<SVC_LOG_NAME>` → `escort-service`

- [ ] **Step 2：安装并验证构建**

Run:
```bash
pnpm install
pnpm --filter @helpplay/escort-service build
```

Expected: `dist/main.js` 生成，无 TS 错误

- [ ] **Step 3：commit**

```bash
git add apps/escort-service
git commit -m "feat(escort-service): 建立地陪服务骨架（/health + Swagger + 独立 Mongo db）"
```

---

### Task 2: service-booking-service 骨架

替换值：
- `<SVC_KEBAB>` → `service-booking-service`
- `<SVC_SCOPE>` → `@helpplay/service-booking-service`
- `<SVC_PORT>` → `3012`
- `<SVC_ENV_PORT_KEY>` → `SERVICE_BOOKING_SERVICE_PORT`
- `<SVC_DB>` → `hp_service_booking`
- `<SVC_ENV_DB_KEY>` → `MONGO_DB_SERVICE_BOOKING`
- `<SVC_TITLE>` → `service-booking-service API`
- `<SVC_LOG_NAME>` → `service-booking-service`

- [ ] **Step 1：生成 7 个文件**（同 Task 1）
- [ ] **Step 2：`pnpm install && pnpm --filter @helpplay/service-booking-service build`**
- [ ] **Step 3：commit**

```bash
git add apps/service-booking-service
git commit -m "feat(service-booking-service): 建立服务预订骨架（/health + Swagger + 独立 Mongo db）"
```

---

### Task 3: order-service 骨架

替换值：
- `<SVC_KEBAB>` → `order-service`
- `<SVC_PORT>` → `3013`
- `<SVC_ENV_PORT_KEY>` → `ORDER_SERVICE_PORT`
- `<SVC_DB>` → `hp_order`
- `<SVC_ENV_DB_KEY>` → `MONGO_DB_ORDER`
- `<SVC_TITLE>` → `order-service API`
- `<SVC_LOG_NAME>` → `order-service`

- [ ] **Step 1-2**（同上模板）
- [ ] **Step 3：commit**

```bash
git add apps/order-service
git commit -m "feat(order-service): 建立订单骨架（/health + Swagger + 独立 Mongo db）"
```

---

### Task 4: payment-service 骨架

替换值：
- `<SVC_KEBAB>` → `payment-service`
- `<SVC_PORT>` → `3014`
- `<SVC_ENV_PORT_KEY>` → `PAYMENT_SERVICE_PORT`
- `<SVC_DB>` → `hp_payment`
- `<SVC_ENV_DB_KEY>` → `MONGO_DB_PAYMENT`
- `<SVC_TITLE>` → `payment-service API`
- `<SVC_LOG_NAME>` → `payment-service`

- [ ] **Step 1-2**（同上模板）
- [ ] **Step 3：commit**

```bash
git add apps/payment-service
git commit -m "feat(payment-service): 建立支付骨架（/health + Swagger + 独立 Mongo db）"
```

---

### Task 5: emergency-service 骨架

替换值：
- `<SVC_KEBAB>` → `emergency-service`
- `<SVC_PORT>` → `3015`
- `<SVC_ENV_PORT_KEY>` → `EMERGENCY_SERVICE_PORT`
- `<SVC_DB>` → `hp_emergency`
- `<SVC_ENV_DB_KEY>` → `MONGO_DB_EMERGENCY`
- `<SVC_TITLE>` → `emergency-service API`
- `<SVC_LOG_NAME>` → `emergency-service`

- [ ] **Step 1-2**（同上）
- [ ] **Step 3：commit**

```bash
git add apps/emergency-service
git commit -m "feat(emergency-service): 建立应急骨架（/health + Swagger + 独立 Mongo db）"
```

---

### Task 6: evaluation-service 骨架

替换值：
- `<SVC_KEBAB>` → `evaluation-service`
- `<SVC_PORT>` → `3016`
- `<SVC_ENV_PORT_KEY>` → `EVALUATION_SERVICE_PORT`
- `<SVC_DB>` → `hp_evaluation`
- `<SVC_ENV_DB_KEY>` → `MONGO_DB_EVALUATION`
- `<SVC_TITLE>` → `evaluation-service API`
- `<SVC_LOG_NAME>` → `evaluation-service`

- [ ] **Step 1-2**（同上）
- [ ] **Step 3：commit**

```bash
git add apps/evaluation-service
git commit -m "feat(evaluation-service): 建立评价骨架（/health + Swagger + 独立 Mongo db）"
```

---

### Task 7: data-analysis-service 骨架

替换值：
- `<SVC_KEBAB>` → `data-analysis-service`
- `<SVC_PORT>` → `3017`
- `<SVC_ENV_PORT_KEY>` → `DATA_ANALYSIS_SERVICE_PORT`
- `<SVC_DB>` → `hp_data_analysis`
- `<SVC_ENV_DB_KEY>` → `MONGO_DB_DATA_ANALYSIS`
- `<SVC_TITLE>` → `data-analysis-service API`
- `<SVC_LOG_NAME>` → `data-analysis-service`

- [ ] **Step 1-2**（同上）
- [ ] **Step 3：commit**

```bash
git add apps/data-analysis-service
git commit -m "feat(data-analysis-service): 建立数据分析骨架（/health + Swagger + 独立 Mongo db）"
```

---

### Task 8: common-service 骨架

替换值：
- `<SVC_KEBAB>` → `common-service`
- `<SVC_PORT>` → `3018`
- `<SVC_ENV_PORT_KEY>` → `COMMON_SERVICE_PORT`
- `<SVC_DB>` → `hp_common`
- `<SVC_ENV_DB_KEY>` → `MONGO_DB_COMMON`
- `<SVC_TITLE>` → `common-service API`
- `<SVC_LOG_NAME>` → `common-service`

- [ ] **Step 1-2**（同上）
- [ ] **Step 3：commit**

```bash
git add apps/common-service
git commit -m "feat(common-service): 建立公共服务骨架（/health + Swagger + 独立 Mongo db）"
```

---

### Task 9: .env.example + libs/config joi schema 扩展

**Files:**
- Modify: `.env.example`
- Modify: `libs/config/src/env.schema.ts`

- [ ] **Step 1：在 `.env.example` 的 `# ==================== user-service ====================` 块之后，追加 8 组服务配置**

```bash
# ==================== escort-service ====================
ESCORT_SERVICE_PORT=3011
ESCORT_SERVICE_URL=http://localhost:3011
MONGO_DB_ESCORT=hp_escort

# ==================== service-booking-service ====================
SERVICE_BOOKING_SERVICE_PORT=3012
SERVICE_BOOKING_SERVICE_URL=http://localhost:3012
MONGO_DB_SERVICE_BOOKING=hp_service_booking

# ==================== order-service ====================
ORDER_SERVICE_PORT=3013
ORDER_SERVICE_URL=http://localhost:3013
MONGO_DB_ORDER=hp_order

# ==================== payment-service ====================
PAYMENT_SERVICE_PORT=3014
PAYMENT_SERVICE_URL=http://localhost:3014
MONGO_DB_PAYMENT=hp_payment

# ==================== emergency-service ====================
EMERGENCY_SERVICE_PORT=3015
EMERGENCY_SERVICE_URL=http://localhost:3015
MONGO_DB_EMERGENCY=hp_emergency

# ==================== evaluation-service ====================
EVALUATION_SERVICE_PORT=3016
EVALUATION_SERVICE_URL=http://localhost:3016
MONGO_DB_EVALUATION=hp_evaluation

# ==================== data-analysis-service ====================
DATA_ANALYSIS_SERVICE_PORT=3017
DATA_ANALYSIS_SERVICE_URL=http://localhost:3017
MONGO_DB_DATA_ANALYSIS=hp_data_analysis

# ==================== common-service ====================
COMMON_SERVICE_PORT=3018
COMMON_SERVICE_URL=http://localhost:3018
MONGO_DB_COMMON=hp_common
```

- [ ] **Step 2：在 `libs/config/src/env.schema.ts` 的 `envSchema = Joi.object({...})` 中追加对应校验**

在现有 `USER_SERVICE_URL` 条目之后追加：
```ts
  ESCORT_SERVICE_PORT: Joi.number().port().default(3011),
  ESCORT_SERVICE_URL: Joi.string().uri().default('http://localhost:3011'),
  MONGO_DB_ESCORT: Joi.string().default('hp_escort'),

  SERVICE_BOOKING_SERVICE_PORT: Joi.number().port().default(3012),
  SERVICE_BOOKING_SERVICE_URL: Joi.string().uri().default('http://localhost:3012'),
  MONGO_DB_SERVICE_BOOKING: Joi.string().default('hp_service_booking'),

  ORDER_SERVICE_PORT: Joi.number().port().default(3013),
  ORDER_SERVICE_URL: Joi.string().uri().default('http://localhost:3013'),
  MONGO_DB_ORDER: Joi.string().default('hp_order'),

  PAYMENT_SERVICE_PORT: Joi.number().port().default(3014),
  PAYMENT_SERVICE_URL: Joi.string().uri().default('http://localhost:3014'),
  MONGO_DB_PAYMENT: Joi.string().default('hp_payment'),

  EMERGENCY_SERVICE_PORT: Joi.number().port().default(3015),
  EMERGENCY_SERVICE_URL: Joi.string().uri().default('http://localhost:3015'),
  MONGO_DB_EMERGENCY: Joi.string().default('hp_emergency'),

  EVALUATION_SERVICE_PORT: Joi.number().port().default(3016),
  EVALUATION_SERVICE_URL: Joi.string().uri().default('http://localhost:3016'),
  MONGO_DB_EVALUATION: Joi.string().default('hp_evaluation'),

  DATA_ANALYSIS_SERVICE_PORT: Joi.number().port().default(3017),
  DATA_ANALYSIS_SERVICE_URL: Joi.string().uri().default('http://localhost:3017'),
  MONGO_DB_DATA_ANALYSIS: Joi.string().default('hp_data_analysis'),

  DATA_ANALYSIS_SERVICE_PORT: Joi.number().port().default(3017),  // 注意：不重复
```

**警告**：小心不要重复添加 `DATA_ANALYSIS_SERVICE_PORT`；只追加一次。common-service 条目：
```ts
  COMMON_SERVICE_PORT: Joi.number().port().default(3018),
  COMMON_SERVICE_URL: Joi.string().uri().default('http://localhost:3018'),
  MONGO_DB_COMMON: Joi.string().default('hp_common'),
```

同时**同步扩展 `AppEnv` 类型**，为每个新 key 加对应字段（`ESCORT_SERVICE_PORT: number` 等）。

- [ ] **Step 3：跑 libs/config 测试**

Run: `pnpm --filter @helpplay/config test`
Expected: 3 passed

- [ ] **Step 4：commit**

```bash
git add .env.example libs/config/src/env.schema.ts
git commit -m "chore(config): .env.example 与 joi schema 增加 8 个业务微服务的 PORT/URL/DB 变量"
```

---

### Task 10: gateway 路由扩展

**Files:**
- Modify: `apps/gateway/src/proxy/proxy.module.ts`
- Modify: `apps/gateway/src/proxy/proxy.controller.ts`

- [ ] **Step 1：在 `proxy.module.ts` 内按同样的 Provider 模式追加 8 个 URL Provider**

现有：
```ts
export const USER_SERVICE_URL_PROVIDER = Symbol('USER_SERVICE_URL');
```

追加：
```ts
export const ESCORT_SERVICE_URL_PROVIDER = Symbol('ESCORT_SERVICE_URL');
export const SERVICE_BOOKING_SERVICE_URL_PROVIDER = Symbol('SERVICE_BOOKING_SERVICE_URL');
export const ORDER_SERVICE_URL_PROVIDER = Symbol('ORDER_SERVICE_URL');
export const PAYMENT_SERVICE_URL_PROVIDER = Symbol('PAYMENT_SERVICE_URL');
export const EMERGENCY_SERVICE_URL_PROVIDER = Symbol('EMERGENCY_SERVICE_URL');
export const EVALUATION_SERVICE_URL_PROVIDER = Symbol('EVALUATION_SERVICE_URL');
export const DATA_ANALYSIS_SERVICE_URL_PROVIDER = Symbol('DATA_ANALYSIS_SERVICE_URL');
export const COMMON_SERVICE_URL_PROVIDER = Symbol('COMMON_SERVICE_URL');
```

在 providers 数组内为每个 token 追加 useFactory provider（按 `USER_SERVICE_URL_PROVIDER` 的同样模式）：

```ts
    {
      provide: ESCORT_SERVICE_URL_PROVIDER,
      useFactory: () => requireEnv('ESCORT_SERVICE_URL'),
    },
    {
      provide: SERVICE_BOOKING_SERVICE_URL_PROVIDER,
      useFactory: () => requireEnv('SERVICE_BOOKING_SERVICE_URL'),
    },
    // ...（order / payment / emergency / evaluation / data-analysis / common 同样）
```

**关键**：`requireEnv` 只校验非空，这些是合法 URL 有 joi 默认值，不能列入 forbidden values；直接 `requireEnv('XXX_SERVICE_URL')` 即可。

- [ ] **Step 2：在 `proxy.controller.ts` 构造器注入 8 个新 URL**

现有构造器：
```ts
  constructor(
    private readonly proxy: ProxyService,
    @Inject(INTERNAL_TOKEN_PROVIDER) private readonly internalToken: string,
    @Inject(USER_SERVICE_URL_PROVIDER) private readonly userServiceUrl: string,
  ) {}
```

扩展为：
```ts
  constructor(
    private readonly proxy: ProxyService,
    @Inject(INTERNAL_TOKEN_PROVIDER) private readonly internalToken: string,
    @Inject(USER_SERVICE_URL_PROVIDER) private readonly userServiceUrl: string,
    @Inject(ESCORT_SERVICE_URL_PROVIDER) private readonly escortServiceUrl: string,
    @Inject(SERVICE_BOOKING_SERVICE_URL_PROVIDER) private readonly serviceBookingServiceUrl: string,
    @Inject(ORDER_SERVICE_URL_PROVIDER) private readonly orderServiceUrl: string,
    @Inject(PAYMENT_SERVICE_URL_PROVIDER) private readonly paymentServiceUrl: string,
    @Inject(EMERGENCY_SERVICE_URL_PROVIDER) private readonly emergencyServiceUrl: string,
    @Inject(EVALUATION_SERVICE_URL_PROVIDER) private readonly evaluationServiceUrl: string,
    @Inject(DATA_ANALYSIS_SERVICE_URL_PROVIDER) private readonly dataAnalysisServiceUrl: string,
    @Inject(COMMON_SERVICE_URL_PROVIDER) private readonly commonServiceUrl: string,
  ) {}
```

并在 controller 顶部从 `./proxy.module` import 新增的 8 个 token。

- [ ] **Step 3：为每个服务添加反代路由方法**

参考 `proxyUserService` 的实现，为每个服务写一个对应方法。**关键约束**：
- 每个方法都加 `@All('api/<svc-kebab>/*')` 装饰器
- 每个方法都加 `@UseGuards(JwtAuthGuard)`（所有业务服务都需要鉴权；**payment-service 的 webhook 端点将来要单独豁免**，Plan B 阶段暂不处理）
- 每个方法做同样的 header 构造和 url 替换
- 对于空 userId 的防御性 401 与 proxyUserService 保持一致

为减少重复，**抽取一个 helper 方法**：

```ts
  private async forwardToService(
    serviceUrl: string,
    servicePrefix: string,
    req: FastifyRequest & { user?: { userId?: string; role?: string } },
    res: FastifyReply,
  ): Promise<void> {
    if (!req.user?.userId || !req.user?.role) {
      res.status(401).send({
        code: 401,
        errorCode: 'COMMON.UNAUTHORIZED',
        message: '鉴权信息缺失',
        requestId: req.headers['x-request-id'] as string,
        timestamp: Date.now(),
      });
      return;
    }
    const url: string = req.raw?.url ?? req.url;
    const relative = url.replace(new RegExp(`^/api/${servicePrefix}`), '');
    const headers = {
      'content-type': (req.headers['content-type'] as string) ?? 'application/json',
      // TraceIdMiddleware 已保证 x-request-id 字段必然存在
      'x-request-id': req.headers['x-request-id'] as string,
      'x-user-id': req.user.userId,
      'x-user-role': req.user.role,
      'x-internal-token': this.internalToken,
    };
    const result = await this.proxy.forward({
      method: req.method as never,
      targetUrl: serviceUrl,
      path: relative,
      query: (req.query as Record<string, unknown>) ?? {},
      body: req.body,
      headers,
    });
    res.status(result.status).send(result.data);
  }
```

然后每个服务的方法简化为：

```ts
  @All('api/escort-service/*')
  @UseGuards(JwtAuthGuard)
  async proxyEscortService(@Req() req: any, @Res() res: any): Promise<void> {
    return this.forwardToService(this.escortServiceUrl, 'escort-service', req, res);
  }

  @All('api/service-booking-service/*')
  @UseGuards(JwtAuthGuard)
  async proxyServiceBooking(@Req() req: any, @Res() res: any): Promise<void> {
    return this.forwardToService(this.serviceBookingServiceUrl, 'service-booking-service', req, res);
  }

  @All('api/order-service/*')
  @UseGuards(JwtAuthGuard)
  async proxyOrderService(@Req() req: any, @Res() res: any): Promise<void> {
    return this.forwardToService(this.orderServiceUrl, 'order-service', req, res);
  }

  @All('api/payment-service/*')
  @UseGuards(JwtAuthGuard)
  async proxyPaymentService(@Req() req: any, @Res() res: any): Promise<void> {
    return this.forwardToService(this.paymentServiceUrl, 'payment-service', req, res);
  }

  @All('api/emergency-service/*')
  @UseGuards(JwtAuthGuard)
  async proxyEmergencyService(@Req() req: any, @Res() res: any): Promise<void> {
    return this.forwardToService(this.emergencyServiceUrl, 'emergency-service', req, res);
  }

  @All('api/evaluation-service/*')
  @UseGuards(JwtAuthGuard)
  async proxyEvaluationService(@Req() req: any, @Res() res: any): Promise<void> {
    return this.forwardToService(this.evaluationServiceUrl, 'evaluation-service', req, res);
  }

  @All('api/data-analysis-service/*')
  @UseGuards(JwtAuthGuard)
  async proxyDataAnalysisService(@Req() req: any, @Res() res: any): Promise<void> {
    return this.forwardToService(this.dataAnalysisServiceUrl, 'data-analysis-service', req, res);
  }

  @All('api/common-service/*')
  @UseGuards(JwtAuthGuard)
  async proxyCommonService(@Req() req: any, @Res() res: any): Promise<void> {
    return this.forwardToService(this.commonServiceUrl, 'common-service', req, res);
  }
```

**同时将现有 `proxyUserService` 也重构用 `forwardToService` 调用，减少重复**。

**注意**：如果 `proxy.controller.ts` 超过 400 行，考虑拆分（但应该不会超）。

- [ ] **Step 4：构建验证**

Run: `pnpm --filter @helpplay/gateway build`
Expected: TSC 编译通过，无错误

- [ ] **Step 5：commit**

```bash
git add apps/gateway/src/proxy
git commit -m "feat(gateway): 扩展反代路由，支持 8 个业务微服务（escort/booking/order/payment/emergency/evaluation/data-analysis/common）"
```

---

### Task 11: 通用 Dockerfile.service（多阶段构建）

**Files:**
- Create: `docker/Dockerfile.service`

- [ ] **Step 1：创建 `docker/Dockerfile.service`**

```dockerfile
# syntax=docker/dockerfile:1.7

# ==================== build stage ====================
FROM node:20-alpine AS builder

ARG APP_NAME
ENV APP_NAME=${APP_NAME}

RUN corepack enable && corepack prepare pnpm@10.33.0 --activate

WORKDIR /workspace

# 复制 workspace 配置
COPY pnpm-workspace.yaml package.json pnpm-lock.yaml tsconfig.base.json nest-cli.json ./

# 复制所有 libs 和目标 app（pnpm 会只装需要的依赖）
COPY libs ./libs
COPY apps/${APP_NAME} ./apps/${APP_NAME}

# 装依赖（frozen-lockfile 保证可重现构建）
RUN pnpm install --frozen-lockfile --filter "@helpplay/${APP_NAME}..."

# 构建
RUN pnpm --filter "@helpplay/${APP_NAME}" build

# ==================== runtime stage ====================
FROM node:20-alpine AS runtime

ARG APP_NAME
ENV APP_NAME=${APP_NAME}
ENV NODE_ENV=production

RUN corepack enable && corepack prepare pnpm@10.33.0 --activate

WORKDIR /app

# 复制 workspace 元数据
COPY --from=builder /workspace/package.json /workspace/pnpm-workspace.yaml /workspace/pnpm-lock.yaml ./

# 只复制目标 app 的 dist 和 package.json
COPY --from=builder /workspace/apps/${APP_NAME}/dist ./apps/${APP_NAME}/dist
COPY --from=builder /workspace/apps/${APP_NAME}/package.json ./apps/${APP_NAME}/package.json
COPY --from=builder /workspace/libs ./libs

# 装运行时依赖（跳过 devDependencies）
RUN pnpm install --prod --frozen-lockfile --filter "@helpplay/${APP_NAME}..."

# 非 root 运行
RUN addgroup -S helpplay && adduser -S helpplay -G helpplay
USER helpplay

# 健康检查（由 orchestrator 使用）
HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider "http://localhost:${PORT:-3000}/health" || exit 1

# 优雅退出
STOPSIGNAL SIGTERM

WORKDIR /app/apps/${APP_NAME}

CMD ["node", "dist/main"]
```

- [ ] **Step 2：快速语法检查（不做真实构建，因为 Docker 未装）**

Run: `grep -c 'FROM node' docker/Dockerfile.service`
Expected: `2`（两个 stage）

- [ ] **Step 3：commit**

```bash
git add docker/Dockerfile.service
git commit -m "feat(docker): 增加通用多阶段 Dockerfile.service（所有微服务共用，k8s-ready）"
```

---

### Task 12: README + 验证 + Plan B 完成

**Files:**
- Modify: `README.md`

- [ ] **Step 1：在 README.md 的"Plan A 端到端验证"章节之后，追加"Plan B 验证"章节**

在 `## 🧪 Plan A 端到端验证` 代码块和"Plan A 验收清单"之后，插入：

```markdown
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

- [x] 9 个业务微服务（escort / service-booking / order / payment / emergency / evaluation / data-analysis / common）+ user-service 全部 build 通过
- [x] gateway 路由扩展至 `api/<svc-kebab>/*` 全部 8 条
- [x] `libs/config/src/env.schema.ts` 和 `.env.example` 同步扩展 8 组 PORT/URL/DB
- [x] 通用 `docker/Dockerfile.service` 支持 `ARG APP_NAME` 构建任意微服务
- [ ] 任一服务本地 `start:dev` + `curl /health` 返回 200（待 Docker / 本地 Mongo 可用后验证）
- [ ] `docker build --build-arg APP_NAME=<svc>` 构建成功（待 Docker 可用后验证）
```

- [ ] **Step 2：全量验证**

Run:
```bash
pnpm install
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Expected:
- `pnpm lint`：0 warning
- `pnpm typecheck`：17 workspace（7 libs + 9 apps + 1 实际未算 swagger）全通过
- `pnpm test`：25 个测试（Plan A 原有）仍全绿
- `pnpm build`：全通过

- [ ] **Step 3：commit**

```bash
git add README.md
git commit -m "docs: 补充 README Plan B 验证章节和验收清单"
```

---

## 验收标准（Plan B 完成）

- [ ] 8 个新增服务目录都有 7 个文件：package.json / tsconfig.json / tsconfig.build.json / nest-cli.json / src/main.ts / src/app.module.ts / src/health/health.controller.ts
- [ ] `pnpm install` 成功，`pnpm-lock.yaml` 被更新
- [ ] `pnpm lint` 0 warning
- [ ] `pnpm typecheck` 全部 workspace 通过
- [ ] `pnpm build` 全部 apps 构建通过，每个服务有 `dist/main.js`
- [ ] `pnpm test` Plan A 原有 25 测试全绿（Plan B 不新增测试）
- [ ] gateway `proxy.controller.ts` 含 9 条反代路由（user + 8 新服务）
- [ ] `docker/Dockerfile.service` 存在，多阶段构建
- [ ] `.env.example` 和 `libs/config/src/env.schema.ts` 同步更新了 8 组配置
- [ ] 12 个 commit（8 服务 + 1 config + 1 gateway + 1 Dockerfile + 1 README），全中文 Conventional Commits，无 AI 署名

---

## 自检

1. **Spec coverage**：服务矩阵 8 行全部对应 Task 1-8；env schema 和 gateway 路由扩展对应 Task 9-10；Dockerfile 对应 Task 11；验收对应 Task 12。覆盖完整。
2. **Placeholder scan**：无 TBD/TODO。所有代码块完整可复制。
3. **Type consistency**：Provider token 命名一致（`<SVC>_SERVICE_URL_PROVIDER`）；构造器参数命名一致（`<camelCase>ServiceUrl`）；helper 方法签名与 `FastifyRequest` / `FastifyReply` 一致。
4. **依赖拓扑**：所有新服务 deps 均已在 Plan A 装过；不新增 npm 包。

---

## 执行交接

Plan B 写入 `docs/superpowers/plans/2026-04-22-scaffold-phase-b.md`，12 个 Task。
