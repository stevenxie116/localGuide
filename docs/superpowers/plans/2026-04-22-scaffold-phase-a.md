# 脚手架期 Plan A - Monorepo 基础 + 核心 libs + 端到端链路

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 建立 pnpm monorepo 基础、7 个核心共享库（config / logger / exceptions / mongo / redis / swagger / auth），以及一条端到端可验证的链路：`小程序 wx.login mock → gateway → user-service → 签发 JWT → 带 token 访问 /me`。

**Architecture:** pnpm workspaces monorepo；`apps/` 放可独立部署微服务，`libs/` 放共享能力库（内部 workspace package，不发 npm）；NestJS 10 + Fastify adapter + TypeScript strict；MongoDB / Redis 用 Docker Compose 起；JWT 由网关统一校验，通过 `x-user-id / x-user-role` 头向下游透传；所有接口必须有 Swagger 注解。

**Tech Stack:** pnpm 9, Node 20, TypeScript 5, NestJS 10, Fastify, Mongoose, ioredis, jsonwebtoken, Winston, class-validator, @nestjs/swagger, Jest, Docker Compose 2.x.

**后续 Plan 引用**：Plan A 完成后，Plan B 复制 user-service 模式新增其余 9 个微服务；本 Plan **不包含** ws-gateway / 前端 / 完整监控栈 / 压测。

---

## 文件清单（Plan A 会创建 / 修改的文件）

**根目录**

| 文件 | 责任 |
|---|---|
| `package.json` | 根 workspace 配置 + 公共脚本 |
| `pnpm-workspace.yaml` | 声明 `apps/*` 和 `libs/*` 为 workspace |
| `tsconfig.base.json` | TS 全局编译选项（strict、paths） |
| `.npmrc` | pnpm 行为配置 |
| `.editorconfig` | 跨编辑器统一缩进 |
| `.prettierrc` / `.prettierignore` | Prettier 配置 |
| `.eslintrc.cjs` / `.eslintignore` | ESLint 配置（TS + NestJS） |
| `commitlint.config.cjs` | Conventional Commits 校验 |
| `.husky/pre-commit` / `.husky/commit-msg` | git hooks |
| `.env.example` | 环境变量模板 |
| `nest-cli.json` | NestJS monorepo 声明 |

**基础设施**

| 文件 | 责任 |
|---|---|
| `docker/docker-compose.dev.yml` | MongoDB + Redis + RabbitMQ + 管理 UI |

**libs/**（7 个核心库，每个库都是一个 workspace package）

| 库 | 责任 |
|---|---|
| `libs/config` | @nestjs/config + joi 校验；启动时缺必需项立即 crash |
| `libs/logger` | Winston JSON 日志 + `x-request-id` 中间件 + traceId 注入 |
| `libs/exceptions` | 业务错误码枚举 + `BusinessException` + 全局 Filter + ResponseInterceptor |
| `libs/mongo` | Mongoose connection 工厂 + `BaseRepository<T>` 通用 CRUD |
| `libs/redis` | ioredis 封装 + 按 DB index 的命名工厂 |
| `libs/swagger` | 统一 `setupSwagger()` + 聚合 OpenAPI JSON 导出 |
| `libs/auth` | JWT Strategy + Guard + `@Roles` / `@CurrentUser` 装饰器 + RBAC |

**apps/**（2 个 app）

| App | 责任 |
|---|---|
| `apps/user-service` | 用户注册 / 登录（手机号 mock + wx.login mock） / 获取 profile，端口 3010 |
| `apps/gateway` | JWT 校验 + 反代 user-service + Swagger 聚合 + 限流，端口 3000 |

**CI**

| 文件 | 责任 |
|---|---|
| `.github/workflows/ci.yml` | lint + typecheck + test + build |

---

## 全局约定

- **commit message 全部中文**，符合 Conventional Commits（CLAUDE.md §5），禁止 AI 署名
- **每个 Task 最后一个 step 必定是 commit**
- **TDD**：业务代码先写测试；纯配置 / 声明式代码可省略
- **不在业务层写 console.log**；用 libs/logger
- **Node 版本**：本 plan 所有步骤默认 Node 20.x；本机需预装 pnpm 9+ 和 Docker

---

### Task 1：初始化 pnpm workspace + 根配置

**Files:**
- Create: `package.json`
- Create: `pnpm-workspace.yaml`
- Create: `.npmrc`
- Create: `.editorconfig`

- [ ] **Step 1：创建 `package.json`**

```json
{
  "name": "helpplay",
  "version": "0.1.0",
  "private": true,
  "description": "地陪服务平台 monorepo",
  "engines": {
    "node": ">=20",
    "pnpm": ">=9"
  },
  "packageManager": "pnpm@9.12.0",
  "scripts": {
    "dev:infra": "docker compose -f docker/docker-compose.dev.yml up -d",
    "dev:infra:down": "docker compose -f docker/docker-compose.dev.yml down",
    "dev:all": "pnpm -r --parallel --filter './apps/*' run start:dev",
    "build": "pnpm -r --filter './apps/*' run build",
    "test": "pnpm -r run test",
    "test:cov": "pnpm -r run test:cov",
    "lint": "eslint \"{apps,libs}/**/*.ts\" --max-warnings 0",
    "lint:fix": "eslint \"{apps,libs}/**/*.ts\" --fix",
    "typecheck": "pnpm -r run typecheck",
    "format": "prettier --write \"{apps,libs}/**/*.{ts,json,md}\"",
    "prepare": "husky"
  },
  "devDependencies": {
    "@commitlint/cli": "^19.5.0",
    "@commitlint/config-conventional": "^19.5.0",
    "@typescript-eslint/eslint-plugin": "^7.18.0",
    "@typescript-eslint/parser": "^7.18.0",
    "eslint": "^8.57.0",
    "eslint-config-prettier": "^9.1.0",
    "eslint-plugin-import": "^2.31.0",
    "eslint-plugin-prettier": "^5.2.1",
    "husky": "^9.1.6",
    "lint-staged": "^15.2.10",
    "prettier": "^3.3.3",
    "typescript": "^5.5.4"
  },
  "lint-staged": {
    "{apps,libs}/**/*.ts": [
      "eslint --fix --max-warnings 0",
      "prettier --write"
    ],
    "{apps,libs}/**/*.{json,md}": [
      "prettier --write"
    ]
  }
}
```

- [ ] **Step 2：创建 `pnpm-workspace.yaml`**

```yaml
packages:
  - apps/*
  - libs/*
```

- [ ] **Step 3：创建 `.npmrc`**

```ini
shamefully-hoist=true
strict-peer-dependencies=false
auto-install-peers=true
link-workspace-packages=true
prefer-workspace-packages=true
```

- [ ] **Step 4：创建 `.editorconfig`**

```ini
root = true

[*]
charset = utf-8
indent_style = space
indent_size = 2
end_of_line = lf
insert_final_newline = true
trim_trailing_whitespace = true

[*.md]
trim_trailing_whitespace = false
```

- [ ] **Step 5：安装依赖并验证**

Run: `pnpm install`
Expected: `Done in ...s` 无错误；生成 `pnpm-lock.yaml` 和 `node_modules/`

- [ ] **Step 6：commit**

```bash
git add package.json pnpm-workspace.yaml .npmrc .editorconfig pnpm-lock.yaml
git commit -m "chore: 初始化 pnpm workspace 和根 package 配置"
```

---

### Task 2：配置 TypeScript 基础

**Files:**
- Create: `tsconfig.base.json`

- [ ] **Step 1：创建 `tsconfig.base.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "lib": ["ES2022"],
    "moduleResolution": "node",
    "declaration": true,
    "sourceMap": true,
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitAny": true,
    "noImplicitThis": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "strictBindCallApply": true,
    "strictPropertyInitialization": true,
    "alwaysStrict": true,
    "esModuleInterop": true,
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "baseUrl": ".",
    "paths": {
      "@helpplay/config": ["libs/config/src"],
      "@helpplay/logger": ["libs/logger/src"],
      "@helpplay/exceptions": ["libs/exceptions/src"],
      "@helpplay/mongo": ["libs/mongo/src"],
      "@helpplay/redis": ["libs/redis/src"],
      "@helpplay/swagger": ["libs/swagger/src"],
      "@helpplay/auth": ["libs/auth/src"]
    }
  }
}
```

- [ ] **Step 2：验证 TS 编译器识别**

Run: `npx tsc --noEmit --project tsconfig.base.json`
Expected: 无输出（空配置不生成任何文件），退出码 0

- [ ] **Step 3：commit**

```bash
git add tsconfig.base.json
git commit -m "chore: 增加 tsconfig.base.json 全局 TS strict 配置"
```

---

### Task 3：配置 ESLint + Prettier

**Files:**
- Create: `.prettierrc`
- Create: `.prettierignore`
- Create: `.eslintrc.cjs`
- Create: `.eslintignore`

- [ ] **Step 1：创建 `.prettierrc`**

```json
{
  "semi": true,
  "trailingComma": "all",
  "singleQuote": true,
  "printWidth": 100,
  "tabWidth": 2,
  "useTabs": false,
  "arrowParens": "always",
  "endOfLine": "lf"
}
```

- [ ] **Step 2：创建 `.prettierignore`**

```
node_modules
dist
build
coverage
pnpm-lock.yaml
.tmp
docs/prototype
docs/requirements
```

- [ ] **Step 3：创建 `.eslintrc.cjs`**

```js
/** @type {import('eslint').Linter.Config} */
module.exports = {
  root: true,
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaVersion: 2022,
    sourceType: 'module',
  },
  plugins: ['@typescript-eslint', 'import', 'prettier'],
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:import/recommended',
    'plugin:import/typescript',
    'plugin:prettier/recommended',
  ],
  rules: {
    'prettier/prettier': 'error',
    '@typescript-eslint/no-explicit-any': 'warn',
    '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
    '@typescript-eslint/explicit-module-boundary-types': 'off',
    'no-console': ['error', { allow: ['warn', 'error'] }],
    'import/order': [
      'error',
      {
        groups: ['builtin', 'external', 'internal', 'parent', 'sibling', 'index'],
        'newlines-between': 'always',
        alphabetize: { order: 'asc' },
      },
    ],
    'import/no-unresolved': 'off',
  },
  settings: {
    'import/resolver': {
      typescript: { project: ['tsconfig.base.json', 'apps/*/tsconfig.json', 'libs/*/tsconfig.json'] },
    },
  },
  ignorePatterns: ['dist', 'build', 'coverage', 'node_modules', '*.js'],
};
```

- [ ] **Step 4：创建 `.eslintignore`**

```
node_modules
dist
build
coverage
*.js
*.d.ts
```

- [ ] **Step 5：追加 ESLint 解析器依赖**

Run: `pnpm add -Dw eslint-import-resolver-typescript@^3.6.3`
Expected: 装包成功，更新 `pnpm-lock.yaml`

- [ ] **Step 6：跑一次 lint 验证配置**

Run: `pnpm lint`
Expected: `warning 0 errors 0`（当前无源文件）

- [ ] **Step 7：commit**

```bash
git add .prettierrc .prettierignore .eslintrc.cjs .eslintignore package.json pnpm-lock.yaml
git commit -m "chore: 配置 ESLint + Prettier + import 排序规则"
```

---

### Task 4：配置 Husky + lint-staged + commitlint

**Files:**
- Create: `commitlint.config.cjs`
- Create: `.husky/pre-commit`
- Create: `.husky/commit-msg`

- [ ] **Step 1：创建 `commitlint.config.cjs`**

```js
module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [
      2,
      'always',
      ['feat', 'fix', 'docs', 'style', 'refactor', 'perf', 'test', 'chore', 'ci', 'build', 'revert'],
    ],
    'subject-max-length': [2, 'always', 72],
    'body-max-line-length': [1, 'always', 120],
    'header-max-length': [2, 'always', 100],
  },
};
```

- [ ] **Step 2：初始化 husky**

Run: `pnpm exec husky init`
Expected: 创建 `.husky/pre-commit`（默认内容 `npm test`），修改 `package.json` 的 `prepare` 脚本

- [ ] **Step 3：写入 `.husky/pre-commit`**

```sh
pnpm exec lint-staged
```

- [ ] **Step 4：创建 `.husky/commit-msg`**

```sh
pnpm exec commitlint --edit "$1"
```

- [ ] **Step 5：赋予钩子执行权限**

Run: `chmod +x .husky/pre-commit .husky/commit-msg`
Expected: 无输出，文件权限变为可执行

- [ ] **Step 6：验证 commit-msg 钩子**

Run: `echo "bad message" | pnpm exec commitlint`
Expected: 报错 `subject may not be empty` / `type may not be empty`，退出码非 0

- [ ] **Step 7：commit**

```bash
git add commitlint.config.cjs .husky/pre-commit .husky/commit-msg package.json
git commit -m "chore: 接入 husky + lint-staged + commitlint 校验"
```

---

### Task 5：创建 `.env.example` 模板

**Files:**
- Create: `.env.example`

- [ ] **Step 1：创建 `.env.example`**

```bash
# ==================== 环境 ====================
NODE_ENV=development
APP_ENV=dev

# ==================== 内部服务通信 ====================
INTERNAL_TOKEN=change-me-internal-32-bytes-random

# ==================== Gateway ====================
GATEWAY_PORT=3000

# ==================== user-service ====================
USER_SERVICE_PORT=3010
USER_SERVICE_URL=http://localhost:3010

# ==================== MongoDB ====================
MONGO_URI=mongodb://localhost:27017
MONGO_DB_USER=hp_user

# ==================== Redis ====================
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB_SESSION=0
REDIS_DB_RATELIMIT=1
REDIS_DB_LOCK=2
REDIS_DB_CACHE=3
REDIS_DB_IDEMPOTENCY=4

# ==================== RabbitMQ ====================
RABBITMQ_URL=amqp://guest:guest@localhost:5672

# ==================== JWT ====================
JWT_SECRET=replace-me-with-32-bytes-random-string
JWT_ACCESS_TTL=2h
JWT_REFRESH_TTL=7d

# ==================== 微信小程序（Mock 模式）====================
WX_MINIPROGRAM_APPID=wxplaceholder000000
WX_MINIPROGRAM_SECRET=placeholder_secret
WX_MOCK=true

# ==================== 腾讯云 COS（脚手架期可留空）====================
COS_SECRET_ID=
COS_SECRET_KEY=
COS_REGION=ap-guangzhou
COS_BUCKET=

# ==================== 可观测（Plan D 使用）====================
JAEGER_ENDPOINT=
LOKI_URL=
```

- [ ] **Step 2：commit**

```bash
git add .env.example
git commit -m "chore: 增加 .env.example 环境变量模板"
```

---

### Task 6：基础设施 docker-compose.dev.yml

**Files:**
- Create: `docker/docker-compose.dev.yml`

- [ ] **Step 1：创建 `docker/docker-compose.dev.yml`**

```yaml
name: helpplay-dev

services:
  mongo:
    image: mongo:7
    container_name: helpplay-mongo
    restart: unless-stopped
    ports:
      - '27017:27017'
    volumes:
      - mongo-data:/data/db
    healthcheck:
      test: ['CMD', 'mongosh', '--quiet', '--eval', "db.adminCommand('ping').ok"]
      interval: 10s
      timeout: 5s
      retries: 5

  mongo-express:
    image: mongo-express:1
    container_name: helpplay-mongo-express
    restart: unless-stopped
    ports:
      - '8081:8081'
    environment:
      ME_CONFIG_MONGODB_SERVER: mongo
      ME_CONFIG_BASICAUTH_USERNAME: admin
      ME_CONFIG_BASICAUTH_PASSWORD: admin
    depends_on:
      mongo:
        condition: service_healthy

  redis:
    image: redis:7
    container_name: helpplay-redis
    restart: unless-stopped
    ports:
      - '6379:6379'
    volumes:
      - redis-data:/data
    command: ['redis-server', '--appendonly', 'yes']
    healthcheck:
      test: ['CMD', 'redis-cli', 'ping']
      interval: 10s
      timeout: 5s
      retries: 5

  rabbitmq:
    image: rabbitmq:3-management
    container_name: helpplay-rabbitmq
    restart: unless-stopped
    ports:
      - '5672:5672'
      - '15672:15672'
    environment:
      RABBITMQ_DEFAULT_USER: guest
      RABBITMQ_DEFAULT_PASS: guest
    volumes:
      - rabbitmq-data:/var/lib/rabbitmq
    healthcheck:
      test: ['CMD', 'rabbitmq-diagnostics', 'ping']
      interval: 15s
      timeout: 5s
      retries: 5

volumes:
  mongo-data:
  redis-data:
  rabbitmq-data:
```

- [ ] **Step 2：启动基础设施**

Run: `pnpm dev:infra`
Expected: 4 个容器成功启动；`docker compose ps` 显示全部 `healthy`

- [ ] **Step 3：连通性自检**

Run: `curl -s http://localhost:15672/ | head -1 && redis-cli -p 6379 ping`
Expected: RabbitMQ 返回 HTML 响应；Redis 返回 `PONG`

- [ ] **Step 4：关闭基础设施（后续按需启动）**

Run: `pnpm dev:infra:down`
Expected: 4 个容器停止

- [ ] **Step 5：commit**

```bash
git add docker/docker-compose.dev.yml package.json
git commit -m "chore: 增加开发环境 docker-compose（Mongo/Redis/RabbitMQ + 管理 UI）"
```

---

### Task 7：libs/config（环境变量 + joi 校验）

**Files:**
- Create: `libs/config/package.json`
- Create: `libs/config/tsconfig.json`
- Create: `libs/config/src/index.ts`
- Create: `libs/config/src/env.schema.ts`
- Create: `libs/config/src/config.module.ts`
- Create: `libs/config/src/config.module.spec.ts`

- [ ] **Step 1：创建 `libs/config/package.json`**

```json
{
  "name": "@helpplay/config",
  "version": "0.1.0",
  "private": true,
  "main": "src/index.ts",
  "types": "src/index.ts",
  "scripts": {
    "typecheck": "tsc --noEmit",
    "test": "jest --passWithNoTests",
    "test:cov": "jest --coverage --passWithNoTests"
  },
  "dependencies": {
    "@nestjs/common": "^10.4.4",
    "@nestjs/config": "^3.2.3",
    "joi": "^17.13.3"
  },
  "devDependencies": {
    "@nestjs/testing": "^10.4.4",
    "@types/jest": "^29.5.13",
    "@types/node": "^20.14.11",
    "jest": "^29.7.0",
    "ts-jest": "^29.2.5",
    "typescript": "^5.5.4"
  },
  "jest": {
    "preset": "ts-jest",
    "testEnvironment": "node",
    "moduleFileExtensions": ["ts", "js"],
    "rootDir": "src",
    "testRegex": ".*\\.spec\\.ts$",
    "collectCoverageFrom": ["**/*.ts", "!**/*.spec.ts", "!**/index.ts"]
  }
}
```

- [ ] **Step 2：创建 `libs/config/tsconfig.json`**

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "outDir": "./dist",
    "rootDir": "./src"
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "**/*.spec.ts"]
}
```

- [ ] **Step 3：创建 `libs/config/src/env.schema.ts`**

```ts
import * as Joi from 'joi';

export const envSchema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'test', 'production').default('development'),
  APP_ENV: Joi.string().valid('dev', 'test', 'staging', 'prod').default('dev'),

  INTERNAL_TOKEN: Joi.string().min(16).required(),

  GATEWAY_PORT: Joi.number().port().default(3000),
  USER_SERVICE_PORT: Joi.number().port().default(3010),
  USER_SERVICE_URL: Joi.string().uri().default('http://localhost:3010'),

  MONGO_URI: Joi.string().uri({ scheme: ['mongodb', 'mongodb+srv'] }).required(),
  MONGO_DB_USER: Joi.string().default('hp_user'),

  REDIS_HOST: Joi.string().default('localhost'),
  REDIS_PORT: Joi.number().port().default(6379),
  REDIS_PASSWORD: Joi.string().allow('').default(''),
  REDIS_DB_SESSION: Joi.number().min(0).max(15).default(0),
  REDIS_DB_RATELIMIT: Joi.number().min(0).max(15).default(1),
  REDIS_DB_LOCK: Joi.number().min(0).max(15).default(2),
  REDIS_DB_CACHE: Joi.number().min(0).max(15).default(3),
  REDIS_DB_IDEMPOTENCY: Joi.number().min(0).max(15).default(4),

  JWT_SECRET: Joi.string().min(16).required(),
  JWT_ACCESS_TTL: Joi.string().default('2h'),
  JWT_REFRESH_TTL: Joi.string().default('7d'),

  WX_MINIPROGRAM_APPID: Joi.string().required(),
  WX_MINIPROGRAM_SECRET: Joi.string().required(),
  WX_MOCK: Joi.boolean().default(true),
});

export type AppEnv = {
  NODE_ENV: 'development' | 'test' | 'production';
  APP_ENV: 'dev' | 'test' | 'staging' | 'prod';
  INTERNAL_TOKEN: string;
  GATEWAY_PORT: number;
  USER_SERVICE_PORT: number;
  USER_SERVICE_URL: string;
  MONGO_URI: string;
  MONGO_DB_USER: string;
  REDIS_HOST: string;
  REDIS_PORT: number;
  REDIS_PASSWORD: string;
  REDIS_DB_SESSION: number;
  REDIS_DB_RATELIMIT: number;
  REDIS_DB_LOCK: number;
  REDIS_DB_CACHE: number;
  REDIS_DB_IDEMPOTENCY: number;
  JWT_SECRET: string;
  JWT_ACCESS_TTL: string;
  JWT_REFRESH_TTL: string;
  WX_MINIPROGRAM_APPID: string;
  WX_MINIPROGRAM_SECRET: string;
  WX_MOCK: boolean;
};
```

- [ ] **Step 4：创建 `libs/config/src/config.module.ts`**

```ts
import { ConfigModule as NestConfigModule } from '@nestjs/config';

import { envSchema } from './env.schema';

export const AppConfigModule = NestConfigModule.forRoot({
  isGlobal: true,
  cache: true,
  validationSchema: envSchema,
  validationOptions: {
    allowUnknown: true,
    abortEarly: false,
  },
});
```

- [ ] **Step 5：创建 `libs/config/src/index.ts`**

```ts
export * from './config.module';
export * from './env.schema';
```

- [ ] **Step 6：写测试 `libs/config/src/config.module.spec.ts`**

```ts
import { envSchema } from './env.schema';

describe('envSchema', () => {
  const base = {
    INTERNAL_TOKEN: 'a'.repeat(32),
    MONGO_URI: 'mongodb://localhost:27017',
    JWT_SECRET: 'b'.repeat(32),
    WX_MINIPROGRAM_APPID: 'wx123456',
    WX_MINIPROGRAM_SECRET: 'secret',
  };

  it('接受最小合法配置并补全默认值', () => {
    const { value, error } = envSchema.validate(base);
    expect(error).toBeUndefined();
    expect(value.NODE_ENV).toBe('development');
    expect(value.GATEWAY_PORT).toBe(3000);
    expect(value.REDIS_DB_SESSION).toBe(0);
  });

  it('缺少 MONGO_URI 时抛错', () => {
    const { INTERNAL_TOKEN, JWT_SECRET, WX_MINIPROGRAM_APPID, WX_MINIPROGRAM_SECRET } = base;
    const { error } = envSchema.validate({
      INTERNAL_TOKEN,
      JWT_SECRET,
      WX_MINIPROGRAM_APPID,
      WX_MINIPROGRAM_SECRET,
    });
    expect(error?.message).toContain('MONGO_URI');
  });

  it('JWT_SECRET 过短时抛错', () => {
    const { error } = envSchema.validate({ ...base, JWT_SECRET: 'short' });
    expect(error?.message).toContain('JWT_SECRET');
  });
});
```

- [ ] **Step 7：本地运行测试**

Run: `pnpm --filter @helpplay/config test`
Expected: 3 个用例全部 PASS

- [ ] **Step 8：commit**

```bash
git add libs/config
git commit -m "feat(config): 建立 libs/config，@nestjs/config + joi 环境变量校验"
```

---

### Task 8：libs/logger（Winston + traceId）

**Files:**
- Create: `libs/logger/package.json`
- Create: `libs/logger/tsconfig.json`
- Create: `libs/logger/src/index.ts`
- Create: `libs/logger/src/logger.service.ts`
- Create: `libs/logger/src/logger.module.ts`
- Create: `libs/logger/src/request-context.ts`
- Create: `libs/logger/src/trace-id.middleware.ts`
- Create: `libs/logger/src/logger.service.spec.ts`

- [ ] **Step 1：创建 `libs/logger/package.json`**

```json
{
  "name": "@helpplay/logger",
  "version": "0.1.0",
  "private": true,
  "main": "src/index.ts",
  "types": "src/index.ts",
  "scripts": {
    "typecheck": "tsc --noEmit",
    "test": "jest --passWithNoTests",
    "test:cov": "jest --coverage --passWithNoTests"
  },
  "dependencies": {
    "@nestjs/common": "^10.4.4",
    "nanoid": "^3.3.7",
    "winston": "^3.15.0",
    "winston-daily-rotate-file": "^5.0.0"
  },
  "devDependencies": {
    "@types/jest": "^29.5.13",
    "@types/node": "^20.14.11",
    "jest": "^29.7.0",
    "ts-jest": "^29.2.5",
    "typescript": "^5.5.4"
  },
  "jest": {
    "preset": "ts-jest",
    "testEnvironment": "node",
    "rootDir": "src",
    "testRegex": ".*\\.spec\\.ts$",
    "collectCoverageFrom": ["**/*.ts", "!**/*.spec.ts", "!**/index.ts"]
  }
}
```

- [ ] **Step 2：创建 `libs/logger/tsconfig.json`**（与 Task 7 Step 2 相同结构）

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "outDir": "./dist",
    "rootDir": "./src"
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "**/*.spec.ts"]
}
```

- [ ] **Step 3：创建 `libs/logger/src/request-context.ts`**

```ts
import { AsyncLocalStorage } from 'node:async_hooks';

export interface RequestContext {
  requestId: string;
  userId?: string;
  userRole?: string;
}

export const requestContextStorage = new AsyncLocalStorage<RequestContext>();

export function getRequestContext(): RequestContext | undefined {
  return requestContextStorage.getStore();
}
```

- [ ] **Step 4：创建 `libs/logger/src/logger.service.ts`**

```ts
import { Injectable, LoggerService as NestLoggerService } from '@nestjs/common';
import * as winston from 'winston';

import { getRequestContext } from './request-context';

@Injectable()
export class AppLoggerService implements NestLoggerService {
  private readonly logger: winston.Logger;

  constructor(serviceName: string) {
    this.logger = winston.createLogger({
      level: process.env.LOG_LEVEL ?? 'info',
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack: true }),
        winston.format.json(),
      ),
      defaultMeta: { service: serviceName },
      transports: [new winston.transports.Console()],
    });
  }

  private enrich(message: unknown, meta?: Record<string, unknown>): [string, Record<string, unknown>] {
    const ctx = getRequestContext();
    const enriched: Record<string, unknown> = { ...meta };
    if (ctx) {
      enriched.requestId = ctx.requestId;
      if (ctx.userId) enriched.userId = ctx.userId;
      if (ctx.userRole) enriched.userRole = ctx.userRole;
    }
    return [typeof message === 'string' ? message : JSON.stringify(message), enriched];
  }

  log(message: unknown, meta?: Record<string, unknown>): void {
    const [m, e] = this.enrich(message, meta);
    this.logger.info(m, e);
  }

  error(message: unknown, trace?: string, meta?: Record<string, unknown>): void {
    const [m, e] = this.enrich(message, { ...meta, trace });
    this.logger.error(m, e);
  }

  warn(message: unknown, meta?: Record<string, unknown>): void {
    const [m, e] = this.enrich(message, meta);
    this.logger.warn(m, e);
  }

  debug(message: unknown, meta?: Record<string, unknown>): void {
    const [m, e] = this.enrich(message, meta);
    this.logger.debug(m, e);
  }

  verbose(message: unknown, meta?: Record<string, unknown>): void {
    const [m, e] = this.enrich(message, meta);
    this.logger.verbose(m, e);
  }
}
```

- [ ] **Step 5：创建 `libs/logger/src/trace-id.middleware.ts`**

```ts
import { Injectable, NestMiddleware } from '@nestjs/common';
import { nanoid } from 'nanoid';

import { requestContextStorage } from './request-context';

const TRACE_HEADER = 'x-request-id';

@Injectable()
export class TraceIdMiddleware implements NestMiddleware {
  use(req: any, res: any, next: () => void): void {
    const existing = req.headers?.[TRACE_HEADER];
    const requestId = typeof existing === 'string' && existing.length > 0 ? existing : nanoid(16);
    req.headers[TRACE_HEADER] = requestId;
    res?.setHeader?.(TRACE_HEADER, requestId);
    const userId = req.headers?.['x-user-id'];
    const userRole = req.headers?.['x-user-role'];
    requestContextStorage.run(
      {
        requestId,
        userId: typeof userId === 'string' ? userId : undefined,
        userRole: typeof userRole === 'string' ? userRole : undefined,
      },
      () => next(),
    );
  }
}
```

- [ ] **Step 6：创建 `libs/logger/src/logger.module.ts`**

```ts
import { DynamicModule, Global, Module, MiddlewareConsumer, NestModule } from '@nestjs/common';

import { AppLoggerService } from './logger.service';
import { TraceIdMiddleware } from './trace-id.middleware';

@Global()
@Module({})
export class LoggerModule implements NestModule {
  static forRoot(serviceName: string): DynamicModule {
    return {
      module: LoggerModule,
      providers: [
        { provide: AppLoggerService, useFactory: () => new AppLoggerService(serviceName) },
      ],
      exports: [AppLoggerService],
    };
  }

  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(TraceIdMiddleware).forRoutes('*');
  }
}
```

- [ ] **Step 7：创建 `libs/logger/src/index.ts`**

```ts
export * from './logger.module';
export * from './logger.service';
export * from './request-context';
export * from './trace-id.middleware';
```

- [ ] **Step 8：写测试 `libs/logger/src/logger.service.spec.ts`**

```ts
import { AppLoggerService } from './logger.service';
import { requestContextStorage } from './request-context';

describe('AppLoggerService', () => {
  it('在请求上下文内记录的日志包含 requestId', () => {
    const logger = new AppLoggerService('test-service');
    const writeSpy = jest.spyOn((logger as any).logger, 'info');
    requestContextStorage.run({ requestId: 'abc123', userId: 'u1' }, () => {
      logger.log('hello');
    });
    expect(writeSpy).toHaveBeenCalledWith('hello', expect.objectContaining({ requestId: 'abc123', userId: 'u1' }));
  });

  it('在上下文外记录的日志不包含 requestId', () => {
    const logger = new AppLoggerService('test-service');
    const writeSpy = jest.spyOn((logger as any).logger, 'warn');
    logger.warn('no context');
    expect(writeSpy).toHaveBeenCalledWith('no context', {});
  });
});
```

- [ ] **Step 9：本地运行测试**

Run: `pnpm --filter @helpplay/logger test`
Expected: 2 个用例 PASS

- [ ] **Step 10：commit**

```bash
git add libs/logger
git commit -m "feat(logger): 建立 libs/logger，Winston JSON 日志 + traceId 中间件"
```

---

### Task 9：libs/exceptions（错误码 + 全局 Filter + ResponseInterceptor）

**Files:**
- Create: `libs/exceptions/package.json`
- Create: `libs/exceptions/tsconfig.json`
- Create: `libs/exceptions/src/index.ts`
- Create: `libs/exceptions/src/codes.ts`
- Create: `libs/exceptions/src/business-exception.ts`
- Create: `libs/exceptions/src/http-exception.filter.ts`
- Create: `libs/exceptions/src/response.interceptor.ts`
- Create: `libs/exceptions/src/business-exception.spec.ts`

- [ ] **Step 1：创建 `libs/exceptions/package.json`**

```json
{
  "name": "@helpplay/exceptions",
  "version": "0.1.0",
  "private": true,
  "main": "src/index.ts",
  "types": "src/index.ts",
  "scripts": {
    "typecheck": "tsc --noEmit",
    "test": "jest --passWithNoTests",
    "test:cov": "jest --coverage --passWithNoTests"
  },
  "dependencies": {
    "@nestjs/common": "^10.4.4",
    "rxjs": "^7.8.1"
  },
  "devDependencies": {
    "@helpplay/logger": "workspace:*",
    "@types/jest": "^29.5.13",
    "jest": "^29.7.0",
    "ts-jest": "^29.2.5",
    "typescript": "^5.5.4"
  },
  "peerDependencies": {
    "@helpplay/logger": "workspace:*"
  },
  "jest": {
    "preset": "ts-jest",
    "testEnvironment": "node",
    "rootDir": "src",
    "testRegex": ".*\\.spec\\.ts$"
  }
}
```

- [ ] **Step 2：创建 `libs/exceptions/tsconfig.json`**

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": { "outDir": "./dist", "rootDir": "./src" },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "**/*.spec.ts"]
}
```

- [ ] **Step 3：创建 `libs/exceptions/src/codes.ts`**

```ts
export const ErrorCodes = {
  COMMON: {
    INTERNAL_ERROR: { http: 500, code: 'COMMON.INTERNAL_ERROR', message: '服务器内部错误' },
    VALIDATION_FAILED: { http: 400, code: 'COMMON.VALIDATION_FAILED', message: '参数校验失败' },
    NOT_FOUND: { http: 404, code: 'COMMON.NOT_FOUND', message: '资源不存在' },
    RATE_LIMITED: { http: 429, code: 'COMMON.RATE_LIMITED', message: '请求过于频繁' },
    UNAUTHORIZED: { http: 401, code: 'COMMON.UNAUTHORIZED', message: '未登录或会话已失效' },
    FORBIDDEN: { http: 403, code: 'COMMON.FORBIDDEN', message: '权限不足' },
  },
  USER: {
    AUTH: {
      TOKEN_EXPIRED: { http: 401, code: 'USER.AUTH.TOKEN_EXPIRED', message: '登录已过期，请重新登录' },
      TOKEN_INVALID: { http: 401, code: 'USER.AUTH.TOKEN_INVALID', message: 'Token 无效' },
      WECHAT_CODE_INVALID: { http: 400, code: 'USER.AUTH.WECHAT_CODE_INVALID', message: '微信 code 无效或已被使用' },
      PHONE_ALREADY_REGISTERED: { http: 409, code: 'USER.AUTH.PHONE_ALREADY_REGISTERED', message: '手机号已注册' },
    },
    PROFILE: {
      NOT_FOUND: { http: 404, code: 'USER.PROFILE.NOT_FOUND', message: '用户不存在' },
    },
  },
} as const;

export type ErrorDef = { http: number; code: string; message: string };
```

- [ ] **Step 4：创建 `libs/exceptions/src/business-exception.ts`**

```ts
import { HttpException } from '@nestjs/common';

import { ErrorDef } from './codes';

export class BusinessException extends HttpException {
  readonly errorCode: string;
  readonly details?: Record<string, unknown>;

  constructor(def: ErrorDef, details?: Record<string, unknown>, messageOverride?: string) {
    super({ errorCode: def.code, message: messageOverride ?? def.message, details }, def.http);
    this.errorCode = def.code;
    this.details = details;
  }
}
```

- [ ] **Step 5：创建 `libs/exceptions/src/http-exception.filter.ts`**

```ts
import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';

import { BusinessException } from './business-exception';

interface ErrorBody {
  code: number;
  errorCode: string;
  message: string;
  requestId: string;
  timestamp: number;
  details?: Record<string, unknown>;
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const req = http.getRequest<any>();
    const res = http.getResponse<any>();
    const requestId = (req?.headers?.['x-request-id'] as string) ?? 'unknown';
    const body = this.toErrorBody(exception, requestId);
    this.logger.error(`[${requestId}] ${body.errorCode} ${body.message}`, (exception as Error)?.stack);
    res.status(body.code).send(body);
  }

  private toErrorBody(exception: unknown, requestId: string): ErrorBody {
    if (exception instanceof BusinessException) {
      const status = exception.getStatus();
      const response = exception.getResponse() as Record<string, unknown>;
      return {
        code: status,
        errorCode: String(response.errorCode ?? 'COMMON.INTERNAL_ERROR'),
        message: String(response.message ?? '服务器内部错误'),
        requestId,
        timestamp: Date.now(),
        details: (response.details as Record<string, unknown>) ?? undefined,
      };
    }
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const response = exception.getResponse();
      const message = typeof response === 'string' ? response : (response as any).message;
      return {
        code: status,
        errorCode: `COMMON.HTTP_${status}`,
        message: Array.isArray(message) ? message.join('; ') : String(message),
        requestId,
        timestamp: Date.now(),
      };
    }
    return {
      code: HttpStatus.INTERNAL_SERVER_ERROR,
      errorCode: 'COMMON.INTERNAL_ERROR',
      message: '服务器内部错误',
      requestId,
      timestamp: Date.now(),
    };
  }
}
```

- [ ] **Step 6：创建 `libs/exceptions/src/response.interceptor.ts`**

```ts
import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable, map } from 'rxjs';

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, unknown> {
  intercept(context: ExecutionContext, next: CallHandler<T>): Observable<unknown> {
    const req = context.switchToHttp().getRequest<any>();
    const requestId = (req?.headers?.['x-request-id'] as string) ?? 'unknown';
    return next.handle().pipe(
      map((data) => ({
        code: 0,
        message: 'ok',
        data: data ?? null,
        requestId,
      })),
    );
  }
}
```

- [ ] **Step 7：创建 `libs/exceptions/src/index.ts`**

```ts
export * from './business-exception';
export * from './codes';
export * from './http-exception.filter';
export * from './response.interceptor';
```

- [ ] **Step 8：写测试 `libs/exceptions/src/business-exception.spec.ts`**

```ts
import { BusinessException } from './business-exception';
import { ErrorCodes } from './codes';

describe('BusinessException', () => {
  it('携带 http status 和 errorCode', () => {
    const ex = new BusinessException(ErrorCodes.USER.AUTH.TOKEN_EXPIRED);
    expect(ex.getStatus()).toBe(401);
    expect(ex.errorCode).toBe('USER.AUTH.TOKEN_EXPIRED');
    expect((ex.getResponse() as any).message).toContain('登录已过期');
  });

  it('支持覆盖 message 与 details', () => {
    const ex = new BusinessException(ErrorCodes.USER.AUTH.PHONE_ALREADY_REGISTERED, { phone: '138' }, '手机号 138 已注册');
    expect((ex.getResponse() as any).message).toBe('手机号 138 已注册');
    expect((ex.getResponse() as any).details).toEqual({ phone: '138' });
  });
});
```

- [ ] **Step 9：本地运行测试**

Run: `pnpm --filter @helpplay/exceptions test`
Expected: 2 个用例 PASS

- [ ] **Step 10：commit**

```bash
git add libs/exceptions
git commit -m "feat(exceptions): 建立 libs/exceptions，业务错误码 + 全局 Filter + 统一响应 Interceptor"
```

---

### Task 10：libs/mongo（连接 + BaseRepository）

**Files:**
- Create: `libs/mongo/package.json`
- Create: `libs/mongo/tsconfig.json`
- Create: `libs/mongo/src/index.ts`
- Create: `libs/mongo/src/mongo.module.ts`
- Create: `libs/mongo/src/base.repository.ts`
- Create: `libs/mongo/src/base.repository.spec.ts`

- [ ] **Step 1：创建 `libs/mongo/package.json`**

```json
{
  "name": "@helpplay/mongo",
  "version": "0.1.0",
  "private": true,
  "main": "src/index.ts",
  "types": "src/index.ts",
  "scripts": {
    "typecheck": "tsc --noEmit",
    "test": "jest --passWithNoTests",
    "test:cov": "jest --coverage --passWithNoTests"
  },
  "dependencies": {
    "@nestjs/common": "^10.4.4",
    "@nestjs/mongoose": "^10.1.0",
    "mongoose": "^8.7.0"
  },
  "devDependencies": {
    "@types/jest": "^29.5.13",
    "jest": "^29.7.0",
    "ts-jest": "^29.2.5",
    "typescript": "^5.5.4"
  },
  "jest": {
    "preset": "ts-jest",
    "testEnvironment": "node",
    "rootDir": "src",
    "testRegex": ".*\\.spec\\.ts$"
  }
}
```

- [ ] **Step 2：创建 `libs/mongo/tsconfig.json`**（同 Task 9 Step 2 结构）

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": { "outDir": "./dist", "rootDir": "./src" },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "**/*.spec.ts"]
}
```

- [ ] **Step 3：创建 `libs/mongo/src/mongo.module.ts`**

```ts
import { DynamicModule, Module } from '@nestjs/common';
import { MongooseModule, MongooseModuleOptions } from '@nestjs/mongoose';

@Module({})
export class AppMongoModule {
  static forService(databaseName: string): DynamicModule {
    return {
      module: AppMongoModule,
      imports: [
        MongooseModule.forRootAsync({
          useFactory: (): MongooseModuleOptions => ({
            uri: process.env.MONGO_URI ?? 'mongodb://localhost:27017',
            dbName: databaseName,
            maxPoolSize: 50,
            minPoolSize: 5,
            serverSelectionTimeoutMS: 5000,
          }),
        }),
      ],
      exports: [MongooseModule],
    };
  }
}
```

- [ ] **Step 4：创建 `libs/mongo/src/base.repository.ts`**

```ts
import { FilterQuery, Model, QueryOptions, Types, UpdateQuery } from 'mongoose';

export abstract class BaseRepository<T extends { _id?: Types.ObjectId }> {
  constructor(protected readonly model: Model<T>) {}

  async create(doc: Partial<T>): Promise<T> {
    const created = await this.model.create(doc as T);
    return created.toObject({ versionKey: false }) as T;
  }

  async findById(id: string | Types.ObjectId): Promise<T | null> {
    const found = await this.model.findById(id).lean<T>().exec();
    return (found as T | null) ?? null;
  }

  async findOne(filter: FilterQuery<T>, options?: QueryOptions<T>): Promise<T | null> {
    const found = await this.model.findOne(filter, null, options).lean<T>().exec();
    return (found as T | null) ?? null;
  }

  async updateOne(filter: FilterQuery<T>, update: UpdateQuery<T>): Promise<T | null> {
    const updated = await this.model
      .findOneAndUpdate(filter, update, { new: true })
      .lean<T>()
      .exec();
    return (updated as T | null) ?? null;
  }

  async deleteOne(filter: FilterQuery<T>): Promise<boolean> {
    const result = await this.model.deleteOne(filter).exec();
    return (result.deletedCount ?? 0) > 0;
  }

  async count(filter: FilterQuery<T> = {}): Promise<number> {
    return this.model.countDocuments(filter).exec();
  }
}
```

- [ ] **Step 5：创建 `libs/mongo/src/index.ts`**

```ts
export * from './mongo.module';
export * from './base.repository';
```

- [ ] **Step 6：写测试 `libs/mongo/src/base.repository.spec.ts`**（用 mock，不连真实 Mongo）

```ts
import { BaseRepository } from './base.repository';

class DummyRepo extends BaseRepository<any> {}

describe('BaseRepository', () => {
  const buildModel = () => {
    const lean = jest.fn().mockReturnThis();
    const exec = jest.fn();
    const chain = { lean, exec };
    const model: any = {
      create: jest.fn(),
      findById: jest.fn(() => chain),
      findOne: jest.fn(() => chain),
      findOneAndUpdate: jest.fn(() => chain),
      deleteOne: jest.fn(() => ({ exec: jest.fn().mockResolvedValue({ deletedCount: 1 }) })),
      countDocuments: jest.fn(() => ({ exec: jest.fn().mockResolvedValue(3) })),
    };
    return { model, chain, exec };
  };

  it('create 调用 model.create 并返回 plain object', async () => {
    const { model } = buildModel();
    model.create.mockResolvedValue({ toObject: () => ({ _id: '1', name: 'a' }) });
    const repo = new DummyRepo(model);
    const result = await repo.create({ name: 'a' });
    expect(result).toEqual({ _id: '1', name: 'a' });
  });

  it('findById 返回 null 当不存在', async () => {
    const { model, chain } = buildModel();
    chain.exec.mockResolvedValue(null);
    const repo = new DummyRepo(model);
    const result = await repo.findById('abc');
    expect(result).toBeNull();
  });

  it('count 返回数值', async () => {
    const { model } = buildModel();
    const repo = new DummyRepo(model);
    await expect(repo.count({})).resolves.toBe(3);
  });
});
```

- [ ] **Step 7：本地运行测试**

Run: `pnpm --filter @helpplay/mongo test`
Expected: 3 个用例 PASS

- [ ] **Step 8：commit**

```bash
git add libs/mongo
git commit -m "feat(mongo): 建立 libs/mongo，MongooseModule 工厂 + BaseRepository 基类"
```

---

### Task 11：libs/redis（ioredis 封装）

**Files:**
- Create: `libs/redis/package.json`
- Create: `libs/redis/tsconfig.json`
- Create: `libs/redis/src/index.ts`
- Create: `libs/redis/src/redis.module.ts`
- Create: `libs/redis/src/redis.service.ts`
- Create: `libs/redis/src/redis.service.spec.ts`

- [ ] **Step 1：创建 `libs/redis/package.json`**

```json
{
  "name": "@helpplay/redis",
  "version": "0.1.0",
  "private": true,
  "main": "src/index.ts",
  "types": "src/index.ts",
  "scripts": {
    "typecheck": "tsc --noEmit",
    "test": "jest --passWithNoTests",
    "test:cov": "jest --coverage --passWithNoTests"
  },
  "dependencies": {
    "@nestjs/common": "^10.4.4",
    "ioredis": "^5.4.1"
  },
  "devDependencies": {
    "@types/jest": "^29.5.13",
    "jest": "^29.7.0",
    "ts-jest": "^29.2.5",
    "typescript": "^5.5.4"
  },
  "jest": {
    "preset": "ts-jest",
    "testEnvironment": "node",
    "rootDir": "src",
    "testRegex": ".*\\.spec\\.ts$"
  }
}
```

- [ ] **Step 2：创建 `libs/redis/tsconfig.json`**（同上结构）

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": { "outDir": "./dist", "rootDir": "./src" },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "**/*.spec.ts"]
}
```

- [ ] **Step 3：创建 `libs/redis/src/redis.service.ts`**

```ts
import { Inject, Injectable, OnModuleDestroy } from '@nestjs/common';
import Redis, { RedisOptions } from 'ioredis';

export const REDIS_OPTIONS = Symbol('REDIS_OPTIONS');

export interface RedisFactoryOptions extends RedisOptions {
  keyPrefix?: string;
}

@Injectable()
export class RedisService implements OnModuleDestroy {
  readonly client: Redis;

  constructor(@Inject(REDIS_OPTIONS) options: RedisFactoryOptions) {
    this.client = new Redis(options);
  }

  async setEx(key: string, value: string, ttlSeconds: number): Promise<void> {
    await this.client.set(key, value, 'EX', ttlSeconds);
  }

  async get(key: string): Promise<string | null> {
    return this.client.get(key);
  }

  async del(key: string): Promise<number> {
    return this.client.del(key);
  }

  async exists(key: string): Promise<boolean> {
    return (await this.client.exists(key)) > 0;
  }

  async onModuleDestroy(): Promise<void> {
    await this.client.quit().catch(() => undefined);
  }
}
```

- [ ] **Step 4：创建 `libs/redis/src/redis.module.ts`**

```ts
import { DynamicModule, Module } from '@nestjs/common';

import { REDIS_OPTIONS, RedisFactoryOptions, RedisService } from './redis.service';

@Module({})
export class RedisModule {
  static forRoot(options: RedisFactoryOptions): DynamicModule {
    return {
      module: RedisModule,
      global: true,
      providers: [
        { provide: REDIS_OPTIONS, useValue: options },
        RedisService,
      ],
      exports: [RedisService],
    };
  }
}
```

- [ ] **Step 5：创建 `libs/redis/src/index.ts`**

```ts
export * from './redis.module';
export * from './redis.service';
```

- [ ] **Step 6：写测试 `libs/redis/src/redis.service.spec.ts`**

```ts
import { RedisService } from './redis.service';

jest.mock('ioredis', () => {
  return jest.fn().mockImplementation(() => ({
    set: jest.fn().mockResolvedValue('OK'),
    get: jest.fn().mockResolvedValue('v'),
    del: jest.fn().mockResolvedValue(1),
    exists: jest.fn().mockResolvedValue(1),
    quit: jest.fn().mockResolvedValue('OK'),
  }));
});

describe('RedisService', () => {
  let service: RedisService;
  beforeEach(() => {
    service = new RedisService({ host: 'localhost', port: 6379 });
  });

  it('setEx 调用 set 带 EX 参数', async () => {
    await service.setEx('k', 'v', 60);
    expect((service as any).client.set).toHaveBeenCalledWith('k', 'v', 'EX', 60);
  });

  it('exists 返回 true 当 key 存在', async () => {
    await expect(service.exists('k')).resolves.toBe(true);
  });

  it('onModuleDestroy 调用 quit', async () => {
    await service.onModuleDestroy();
    expect((service as any).client.quit).toHaveBeenCalled();
  });
});
```

- [ ] **Step 7：本地运行测试**

Run: `pnpm --filter @helpplay/redis test`
Expected: 3 个用例 PASS

- [ ] **Step 8：commit**

```bash
git add libs/redis
git commit -m "feat(redis): 建立 libs/redis，ioredis 封装 + RedisService 基础 API"
```

---

### Task 12：libs/swagger（统一 setup + 聚合）

**Files:**
- Create: `libs/swagger/package.json`
- Create: `libs/swagger/tsconfig.json`
- Create: `libs/swagger/src/index.ts`
- Create: `libs/swagger/src/setup.ts`

- [ ] **Step 1：创建 `libs/swagger/package.json`**

```json
{
  "name": "@helpplay/swagger",
  "version": "0.1.0",
  "private": true,
  "main": "src/index.ts",
  "types": "src/index.ts",
  "scripts": {
    "typecheck": "tsc --noEmit",
    "test": "jest --passWithNoTests"
  },
  "dependencies": {
    "@nestjs/common": "^10.4.4",
    "@nestjs/core": "^10.4.4",
    "@nestjs/swagger": "^7.4.2"
  },
  "devDependencies": {
    "@types/jest": "^29.5.13",
    "jest": "^29.7.0",
    "ts-jest": "^29.2.5",
    "typescript": "^5.5.4"
  },
  "jest": {
    "preset": "ts-jest",
    "testEnvironment": "node",
    "rootDir": "src",
    "testRegex": ".*\\.spec\\.ts$"
  }
}
```

- [ ] **Step 2：创建 `libs/swagger/tsconfig.json`**（同上）

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": { "outDir": "./dist", "rootDir": "./src" },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "**/*.spec.ts"]
}
```

- [ ] **Step 3：创建 `libs/swagger/src/setup.ts`**

```ts
import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export interface SwaggerSetupOptions {
  title: string;
  description?: string;
  version?: string;
  path?: string;
}

export function setupSwagger(app: INestApplication, options: SwaggerSetupOptions): void {
  const isProd = process.env.NODE_ENV === 'production';
  if (isProd && process.env.SWAGGER_ENABLED !== 'true') {
    return;
  }
  const builder = new DocumentBuilder()
    .setTitle(options.title)
    .setDescription(options.description ?? 'helpplay API')
    .setVersion(options.version ?? '0.1.0')
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT', name: 'Authorization', in: 'header' },
      'JWT',
    );
  const document = SwaggerModule.createDocument(app, builder.build());
  SwaggerModule.setup(options.path ?? 'api-docs', app, document, {
    swaggerOptions: { persistAuthorization: true },
  });
}
```

- [ ] **Step 4：创建 `libs/swagger/src/index.ts`**

```ts
export * from './setup';
```

- [ ] **Step 5：commit（本库无独立测试，跟随 user-service 联调验证）**

```bash
git add libs/swagger
git commit -m "feat(swagger): 建立 libs/swagger，统一 setupSwagger + 生产开关"
```

---

### Task 13：libs/auth（JWT Strategy + Guard + 装饰器）

**Files:**
- Create: `libs/auth/package.json`
- Create: `libs/auth/tsconfig.json`
- Create: `libs/auth/src/index.ts`
- Create: `libs/auth/src/auth.module.ts`
- Create: `libs/auth/src/jwt.service.ts`
- Create: `libs/auth/src/jwt-auth.guard.ts`
- Create: `libs/auth/src/header-user.guard.ts`
- Create: `libs/auth/src/roles.decorator.ts`
- Create: `libs/auth/src/roles.guard.ts`
- Create: `libs/auth/src/current-user.decorator.ts`
- Create: `libs/auth/src/auth.types.ts`
- Create: `libs/auth/src/jwt.service.spec.ts`

**设计要点：**
- gateway 使用 `JwtAuthGuard` 做真实 JWT 校验
- 下游服务使用 `HeaderUserGuard` 信任网关注入的 `x-user-id / x-user-role`（不再解析 JWT）
- `@Roles('admin')` 搭配 `RolesGuard` 做角色控制
- `@CurrentUser()` 装饰器注入当前用户

- [ ] **Step 1：创建 `libs/auth/package.json`**

```json
{
  "name": "@helpplay/auth",
  "version": "0.1.0",
  "private": true,
  "main": "src/index.ts",
  "types": "src/index.ts",
  "scripts": {
    "typecheck": "tsc --noEmit",
    "test": "jest --passWithNoTests",
    "test:cov": "jest --coverage --passWithNoTests"
  },
  "dependencies": {
    "@nestjs/common": "^10.4.4",
    "@nestjs/core": "^10.4.4",
    "jsonwebtoken": "^9.0.2"
  },
  "devDependencies": {
    "@helpplay/exceptions": "workspace:*",
    "@types/jest": "^29.5.13",
    "@types/jsonwebtoken": "^9.0.7",
    "jest": "^29.7.0",
    "ts-jest": "^29.2.5",
    "typescript": "^5.5.4"
  },
  "peerDependencies": {
    "@helpplay/exceptions": "workspace:*"
  },
  "jest": {
    "preset": "ts-jest",
    "testEnvironment": "node",
    "rootDir": "src",
    "testRegex": ".*\\.spec\\.ts$"
  }
}
```

- [ ] **Step 2：创建 `libs/auth/tsconfig.json`**（同上）

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": { "outDir": "./dist", "rootDir": "./src" },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "**/*.spec.ts"]
}
```

- [ ] **Step 3：创建 `libs/auth/src/auth.types.ts`**

```ts
export type AuthRole = 'user' | 'escort' | 'operator' | 'admin';

export interface AuthUser {
  userId: string;
  role: AuthRole;
}

export interface JwtPayload extends AuthUser {
  iat: number;
  exp: number;
}
```

- [ ] **Step 4：创建 `libs/auth/src/jwt.service.ts`**

```ts
import { Inject, Injectable } from '@nestjs/common';
import * as jwt from 'jsonwebtoken';

import { AuthUser, JwtPayload } from './auth.types';

export const JWT_OPTIONS = Symbol('JWT_OPTIONS');

export interface JwtOptions {
  secret: string;
  accessTtl: string; // e.g. '2h'
  refreshTtl: string; // e.g. '7d'
}

@Injectable()
export class AppJwtService {
  constructor(@Inject(JWT_OPTIONS) private readonly options: JwtOptions) {}

  signAccess(user: AuthUser): string {
    return jwt.sign({ userId: user.userId, role: user.role }, this.options.secret, {
      expiresIn: this.options.accessTtl as any,
    });
  }

  signRefresh(user: AuthUser): string {
    return jwt.sign({ userId: user.userId, role: user.role, type: 'refresh' }, this.options.secret, {
      expiresIn: this.options.refreshTtl as any,
    });
  }

  verify(token: string): JwtPayload {
    return jwt.verify(token, this.options.secret) as JwtPayload;
  }
}
```

- [ ] **Step 5：创建 `libs/auth/src/jwt-auth.guard.ts`**

```ts
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';

import { BusinessException, ErrorCodes } from '@helpplay/exceptions';

import { AppJwtService } from './jwt.service';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwt: AppJwtService) {}

  canActivate(context: ExecutionContext): boolean {
    const req: any = context.switchToHttp().getRequest();
    const header: string | undefined = req?.headers?.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      throw new BusinessException(ErrorCodes.COMMON.UNAUTHORIZED);
    }
    const token = header.slice('Bearer '.length);
    try {
      const payload = this.jwt.verify(token);
      req.user = { userId: payload.userId, role: payload.role };
      req.headers['x-user-id'] = payload.userId;
      req.headers['x-user-role'] = payload.role;
      return true;
    } catch (err: any) {
      if (err?.name === 'TokenExpiredError') {
        throw new BusinessException(ErrorCodes.USER.AUTH.TOKEN_EXPIRED);
      }
      throw new BusinessException(ErrorCodes.USER.AUTH.TOKEN_INVALID);
    }
  }
}
```

- [ ] **Step 6：创建 `libs/auth/src/header-user.guard.ts`**

```ts
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';

import { BusinessException, ErrorCodes } from '@helpplay/exceptions';

import { AuthRole } from './auth.types';

@Injectable()
export class HeaderUserGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req: any = context.switchToHttp().getRequest();
    const userId = req?.headers?.['x-user-id'];
    const role = req?.headers?.['x-user-role'];
    if (typeof userId !== 'string' || typeof role !== 'string') {
      throw new BusinessException(ErrorCodes.COMMON.UNAUTHORIZED);
    }
    req.user = { userId, role: role as AuthRole };
    return true;
  }
}
```

- [ ] **Step 7：创建 `libs/auth/src/roles.decorator.ts` + `libs/auth/src/roles.guard.ts`**

`roles.decorator.ts`:

```ts
import { SetMetadata } from '@nestjs/common';

import { AuthRole } from './auth.types';

export const ROLES_KEY = 'allowed_roles';

export const Roles = (...roles: AuthRole[]) => SetMetadata(ROLES_KEY, roles);
```

`roles.guard.ts`:

```ts
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { BusinessException, ErrorCodes } from '@helpplay/exceptions';

import { AuthRole } from './auth.types';
import { ROLES_KEY } from './roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<AuthRole[] | undefined>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required || required.length === 0) return true;
    const req: any = context.switchToHttp().getRequest();
    const role = req?.user?.role as AuthRole | undefined;
    if (!role || !required.includes(role)) {
      throw new BusinessException(ErrorCodes.COMMON.FORBIDDEN);
    }
    return true;
  }
}
```

- [ ] **Step 8：创建 `libs/auth/src/current-user.decorator.ts`**

```ts
import { ExecutionContext, createParamDecorator } from '@nestjs/common';

import { AuthUser } from './auth.types';

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthUser | undefined => {
    const req: any = ctx.switchToHttp().getRequest();
    return req?.user as AuthUser | undefined;
  },
);
```

- [ ] **Step 9：创建 `libs/auth/src/auth.module.ts`**

```ts
import { DynamicModule, Global, Module } from '@nestjs/common';

import { HeaderUserGuard } from './header-user.guard';
import { JwtAuthGuard } from './jwt-auth.guard';
import { AppJwtService, JWT_OPTIONS, JwtOptions } from './jwt.service';
import { RolesGuard } from './roles.guard';

@Global()
@Module({})
export class AuthModule {
  static forGateway(options: JwtOptions): DynamicModule {
    return {
      module: AuthModule,
      providers: [
        { provide: JWT_OPTIONS, useValue: options },
        AppJwtService,
        JwtAuthGuard,
        RolesGuard,
      ],
      exports: [AppJwtService, JwtAuthGuard, RolesGuard],
    };
  }

  static forDownstream(): DynamicModule {
    return {
      module: AuthModule,
      providers: [HeaderUserGuard, RolesGuard],
      exports: [HeaderUserGuard, RolesGuard],
    };
  }
}
```

- [ ] **Step 10：创建 `libs/auth/src/index.ts`**

```ts
export * from './auth.module';
export * from './auth.types';
export * from './jwt.service';
export * from './jwt-auth.guard';
export * from './header-user.guard';
export * from './roles.decorator';
export * from './roles.guard';
export * from './current-user.decorator';
```

- [ ] **Step 11：写测试 `libs/auth/src/jwt.service.spec.ts`**

```ts
import { AppJwtService } from './jwt.service';

describe('AppJwtService', () => {
  const svc = new AppJwtService({ secret: 's'.repeat(32), accessTtl: '1h', refreshTtl: '7d' });

  it('签发 access token 后可被 verify', () => {
    const token = svc.signAccess({ userId: 'u1', role: 'user' });
    const payload = svc.verify(token);
    expect(payload.userId).toBe('u1');
    expect(payload.role).toBe('user');
  });

  it('错误 secret 解析失败', () => {
    const token = svc.signAccess({ userId: 'u1', role: 'user' });
    const bad = new AppJwtService({ secret: 'x'.repeat(32), accessTtl: '1h', refreshTtl: '7d' });
    expect(() => bad.verify(token)).toThrow();
  });
});
```

- [ ] **Step 12：本地运行测试**

Run: `pnpm --filter @helpplay/auth test`
Expected: 2 个用例 PASS

- [ ] **Step 13：commit**

```bash
git add libs/auth
git commit -m "feat(auth): 建立 libs/auth，JWT 服务 + Guard + RBAC 装饰器"
```

---

### Task 14：apps/user-service 初始化（NestJS app + Fastify）

**Files:**
- Create: `apps/user-service/package.json`
- Create: `apps/user-service/tsconfig.json`
- Create: `apps/user-service/tsconfig.build.json`
- Create: `apps/user-service/nest-cli.json`
- Create: `apps/user-service/src/main.ts`
- Create: `apps/user-service/src/app.module.ts`
- Create: `apps/user-service/src/health/health.controller.ts`

- [ ] **Step 1：创建 `apps/user-service/package.json`**

```json
{
  "name": "@helpplay/user-service",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "build": "nest build",
    "start": "node dist/main",
    "start:dev": "nest start --watch",
    "test": "jest",
    "test:cov": "jest --coverage",
    "test:e2e": "jest --config test/jest-e2e.json",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "@helpplay/auth": "workspace:*",
    "@helpplay/config": "workspace:*",
    "@helpplay/exceptions": "workspace:*",
    "@helpplay/logger": "workspace:*",
    "@helpplay/mongo": "workspace:*",
    "@helpplay/redis": "workspace:*",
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
    "@types/jest": "^29.5.13",
    "@types/node": "^20.14.11",
    "@types/supertest": "^6.0.2",
    "jest": "^29.7.0",
    "source-map-support": "^0.5.21",
    "supertest": "^7.0.0",
    "ts-jest": "^29.2.5",
    "ts-loader": "^9.5.1",
    "ts-node": "^10.9.2",
    "tsconfig-paths": "^4.2.0",
    "typescript": "^5.5.4"
  },
  "jest": {
    "preset": "ts-jest",
    "testEnvironment": "node",
    "rootDir": "src",
    "testRegex": ".*\\.spec\\.ts$",
    "moduleNameMapper": {
      "^@helpplay/(.*)$": "<rootDir>/../../../libs/$1/src"
    },
    "collectCoverageFrom": ["**/*.ts", "!**/*.spec.ts", "!main.ts"]
  }
}
```

- [ ] **Step 2：创建 `apps/user-service/tsconfig.json`**

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "outDir": "./dist",
    "rootDir": "./src",
    "paths": {
      "@helpplay/*": ["../../libs/*/src"]
    }
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "test"]
}
```

- [ ] **Step 3：创建 `apps/user-service/tsconfig.build.json`**

```json
{
  "extends": "./tsconfig.json",
  "exclude": ["node_modules", "test", "dist", "**/*spec.ts"]
}
```

- [ ] **Step 4：创建 `apps/user-service/nest-cli.json`**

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

- [ ] **Step 5：创建 `apps/user-service/src/health/health.controller.ts`**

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

- [ ] **Step 6：创建 `apps/user-service/src/app.module.ts`**（先只挂 HealthController，下一 Task 加用户模块）

```ts
import { Module } from '@nestjs/common';

import { AppConfigModule } from '@helpplay/config';
import { LoggerModule } from '@helpplay/logger';

import { HealthController } from './health/health.controller';

@Module({
  imports: [AppConfigModule, LoggerModule.forRoot('user-service')],
  controllers: [HealthController],
})
export class AppModule {}
```

- [ ] **Step 7：创建 `apps/user-service/src/main.ts`**

```ts
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';

import { AllExceptionsFilter, ResponseInterceptor } from '@helpplay/exceptions';
import { setupSwagger } from '@helpplay/swagger';

import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestFastifyApplication>(AppModule, new FastifyAdapter({ logger: false }));
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: true }));
  app.useGlobalFilters(new AllExceptionsFilter());
  app.useGlobalInterceptors(new ResponseInterceptor());
  setupSwagger(app, { title: 'user-service API', path: 'api-docs' });
  const port = Number(process.env.USER_SERVICE_PORT ?? 3010);
  await app.listen(port, '0.0.0.0');
  console.warn(`[user-service] listening on ${port}`);
}

void bootstrap();
```

- [ ] **Step 8：安装依赖并启动**

Run: `pnpm install` then `pnpm --filter @helpplay/user-service start:dev`
Expected: 日志出现 `[user-service] listening on 3010`

- [ ] **Step 9：验证 /health**

Run: `curl -s http://localhost:3010/health`
Expected: `{"code":0,"message":"ok","data":{"status":"ok"},"requestId":"..."}`

- [ ] **Step 10：停止进程（Ctrl+C），commit**

```bash
git add apps/user-service pnpm-lock.yaml
git commit -m "feat(user-service): 初始化 NestJS + Fastify app 和 /health 端点"
```

---

### Task 15：apps/user-service 用户 entity + repository

**Files:**
- Create: `apps/user-service/src/users/user.entity.ts`
- Create: `apps/user-service/src/users/users.repository.ts`
- Create: `apps/user-service/src/users/users.repository.spec.ts`

- [ ] **Step 1：创建 `apps/user-service/src/users/user.entity.ts`**

```ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type UserDocument = HydratedDocument<User>;

@Schema({ timestamps: true, collection: 'users' })
export class User {
  _id!: Types.ObjectId;

  @Prop({ type: String, required: true, unique: true, index: true })
  openId!: string;

  @Prop({ type: String, unique: true, sparse: true, index: true })
  phoneHash?: string;

  @Prop({ type: String, default: '用户' })
  nickname!: string;

  @Prop({ type: String, default: '' })
  avatarUrl!: string;

  @Prop({ type: String, enum: ['user', 'escort', 'operator', 'admin'], default: 'user', index: true })
  role!: 'user' | 'escort' | 'operator' | 'admin';

  @Prop({ type: Boolean, default: true })
  active!: boolean;
}

export const UserSchema = SchemaFactory.createForClass(User);
```

- [ ] **Step 2：创建 `apps/user-service/src/users/users.repository.ts`**

```ts
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { BaseRepository } from '@helpplay/mongo';

import { User } from './user.entity';

@Injectable()
export class UsersRepository extends BaseRepository<User> {
  constructor(@InjectModel(User.name) model: Model<User>) {
    super(model);
  }

  async findByOpenId(openId: string): Promise<User | null> {
    return this.findOne({ openId });
  }

  async findByPhoneHash(phoneHash: string): Promise<User | null> {
    return this.findOne({ phoneHash });
  }
}
```

- [ ] **Step 3：写测试 `apps/user-service/src/users/users.repository.spec.ts`**

```ts
import { UsersRepository } from './users.repository';

describe('UsersRepository', () => {
  const chain = { lean: jest.fn().mockReturnThis(), exec: jest.fn() };
  const model: any = { findOne: jest.fn(() => chain), create: jest.fn() };
  const repo = new UsersRepository(model);

  it('findByOpenId 以 openId 条件查询', async () => {
    chain.exec.mockResolvedValue({ _id: '1', openId: 'ox' });
    const u = await repo.findByOpenId('ox');
    expect(model.findOne).toHaveBeenCalledWith({ openId: 'ox' }, null, undefined);
    expect(u?.openId).toBe('ox');
  });

  it('findByPhoneHash 以 phoneHash 查询', async () => {
    chain.exec.mockResolvedValue(null);
    const u = await repo.findByPhoneHash('h');
    expect(model.findOne).toHaveBeenCalledWith({ phoneHash: 'h' }, null, undefined);
    expect(u).toBeNull();
  });
});
```

- [ ] **Step 4：本地运行测试**

Run: `pnpm --filter @helpplay/user-service test --runTestsByPath src/users/users.repository.spec.ts`
Expected: 2 个用例 PASS

- [ ] **Step 5：commit**

```bash
git add apps/user-service/src/users
git commit -m "feat(user-service): 增加 User entity 和 UsersRepository"
```

---

### Task 16：apps/user-service 登录 Service（TDD）

**Files:**
- Create: `apps/user-service/src/users/users.service.ts`
- Create: `apps/user-service/src/users/users.service.spec.ts`
- Create: `apps/user-service/src/users/wechat.client.ts`

**设计：** `loginByWechat(code)` 流程：
1. 调 wechat client 拿 openId（`WX_MOCK=true` 时返回 `mock_{code}`）
2. 以 openId 查用户，没有就创建
3. 返回 user 对象（controller 再签 JWT）

- [ ] **Step 1：先写测试 `users.service.spec.ts`**

```ts
import { BusinessException } from '@helpplay/exceptions';

import { UsersService } from './users.service';

describe('UsersService.loginByWechat', () => {
  const repo: any = { findByOpenId: jest.fn(), create: jest.fn() };
  const wechat: any = { code2session: jest.fn() };
  const svc = new UsersService(repo, wechat);

  beforeEach(() => jest.clearAllMocks());

  it('code 无效时抛 WECHAT_CODE_INVALID', async () => {
    wechat.code2session.mockRejectedValue(new Error('bad code'));
    await expect(svc.loginByWechat('badcode')).rejects.toBeInstanceOf(BusinessException);
  });

  it('openId 已存在则返回现有用户', async () => {
    wechat.code2session.mockResolvedValue({ openId: 'o1' });
    repo.findByOpenId.mockResolvedValue({ _id: 'u1', openId: 'o1', role: 'user' });
    const u = await svc.loginByWechat('c1');
    expect(u._id).toBe('u1');
    expect(repo.create).not.toHaveBeenCalled();
  });

  it('openId 不存在则创建新用户并返回', async () => {
    wechat.code2session.mockResolvedValue({ openId: 'o2' });
    repo.findByOpenId.mockResolvedValue(null);
    repo.create.mockResolvedValue({ _id: 'u2', openId: 'o2', role: 'user' });
    const u = await svc.loginByWechat('c2');
    expect(repo.create).toHaveBeenCalledWith({ openId: 'o2', role: 'user', active: true });
    expect(u._id).toBe('u2');
  });
});
```

- [ ] **Step 2：运行测试验证失败**

Run: `pnpm --filter @helpplay/user-service test --runTestsByPath src/users/users.service.spec.ts`
Expected: 失败，提示 UsersService 未定义或方法未实现

- [ ] **Step 3：创建 `apps/user-service/src/users/wechat.client.ts`**

```ts
import { Injectable, Logger } from '@nestjs/common';

export interface WechatSession {
  openId: string;
  unionId?: string;
  sessionKey?: string;
}

@Injectable()
export class WechatClient {
  private readonly logger = new Logger(WechatClient.name);

  async code2session(code: string): Promise<WechatSession> {
    if (!code || code.length < 4) {
      throw new Error('empty code');
    }
    if (process.env.WX_MOCK === 'true') {
      this.logger.warn(`[mock] code2session code=${code}`);
      return { openId: `mock_${code}`, sessionKey: 'mock_session_key' };
    }
    throw new Error('wechat_code2session_not_implemented');
  }
}
```

- [ ] **Step 4：创建 `apps/user-service/src/users/users.service.ts`**

```ts
import { Injectable } from '@nestjs/common';

import { BusinessException, ErrorCodes } from '@helpplay/exceptions';

import { User } from './user.entity';
import { UsersRepository } from './users.repository';
import { WechatClient } from './wechat.client';

@Injectable()
export class UsersService {
  constructor(
    private readonly users: UsersRepository,
    private readonly wechat: WechatClient,
  ) {}

  async loginByWechat(code: string): Promise<User> {
    let session;
    try {
      session = await this.wechat.code2session(code);
    } catch {
      throw new BusinessException(ErrorCodes.USER.AUTH.WECHAT_CODE_INVALID);
    }
    const existing = await this.users.findByOpenId(session.openId);
    if (existing) return existing;
    return this.users.create({ openId: session.openId, role: 'user', active: true });
  }

  async getProfile(userId: string): Promise<User> {
    const u = await this.users.findById(userId);
    if (!u) throw new BusinessException(ErrorCodes.USER.PROFILE.NOT_FOUND);
    return u;
  }
}
```

- [ ] **Step 5：重新跑测试验证通过**

Run: `pnpm --filter @helpplay/user-service test --runTestsByPath src/users/users.service.spec.ts`
Expected: 3 个用例 PASS

- [ ] **Step 6：commit**

```bash
git add apps/user-service/src/users
git commit -m "feat(user-service): 增加 UsersService + wechat mock client，支持 code2session 登录"
```

---

### Task 17：apps/user-service 登录 Controller + DTO + 接入 gateway 鉴权信号

**Files:**
- Create: `apps/user-service/src/users/dto/wechat-login.request.dto.ts`
- Create: `apps/user-service/src/users/dto/auth.response.dto.ts`
- Create: `apps/user-service/src/users/dto/user.response.dto.ts`
- Create: `apps/user-service/src/users/users.controller.ts`
- Create: `apps/user-service/src/users/users.module.ts`
- Modify: `apps/user-service/src/app.module.ts`

- [ ] **Step 1：创建 `dto/wechat-login.request.dto.ts`**

```ts
import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class WechatLoginRequestDto {
  @ApiProperty({ description: 'wx.login 返回的临时 code' })
  @IsString()
  @MinLength(4)
  code!: string;
}
```

- [ ] **Step 2：创建 `dto/auth.response.dto.ts` 和 `dto/user.response.dto.ts`**

`auth.response.dto.ts`:

```ts
import { ApiProperty } from '@nestjs/swagger';

export class AuthResponseDto {
  @ApiProperty() accessToken!: string;
  @ApiProperty() refreshToken!: string;
  @ApiProperty() userId!: string;
  @ApiProperty({ enum: ['user', 'escort', 'operator', 'admin'] }) role!: string;
}
```

`user.response.dto.ts`:

```ts
import { ApiProperty } from '@nestjs/swagger';

export class UserResponseDto {
  @ApiProperty() userId!: string;
  @ApiProperty() nickname!: string;
  @ApiProperty() avatarUrl!: string;
  @ApiProperty({ enum: ['user', 'escort', 'operator', 'admin'] }) role!: string;
}
```

- [ ] **Step 3：创建 `users.controller.ts`**

```ts
import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { AppJwtService, AuthUser, CurrentUser, HeaderUserGuard } from '@helpplay/auth';

import { WechatLoginRequestDto } from './dto/wechat-login.request.dto';
import { AuthResponseDto } from './dto/auth.response.dto';
import { UserResponseDto } from './dto/user.response.dto';
import { UsersService } from './users.service';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: AppJwtService,
  ) {}

  @Post('login/wechat')
  @ApiOperation({ summary: '微信小程序 code2session 登录 / 自动注册' })
  @ApiResponse({ status: 200, type: AuthResponseDto })
  async wechatLogin(@Body() body: WechatLoginRequestDto): Promise<AuthResponseDto> {
    const user = await this.users.loginByWechat(body.code);
    const userId = String(user._id);
    const role = user.role;
    return {
      accessToken: this.jwt.signAccess({ userId, role }),
      refreshToken: this.jwt.signRefresh({ userId, role }),
      userId,
      role,
    };
  }

  @Get('me')
  @UseGuards(HeaderUserGuard)
  @ApiBearerAuth('JWT')
  @ApiOperation({ summary: '获取当前用户 profile（网关已注入 x-user-id）' })
  @ApiResponse({ status: 200, type: UserResponseDto })
  async me(@CurrentUser() current: AuthUser): Promise<UserResponseDto> {
    const u = await this.users.getProfile(current.userId);
    return {
      userId: String(u._id),
      nickname: u.nickname,
      avatarUrl: u.avatarUrl,
      role: u.role,
    };
  }
}
```

- [ ] **Step 4：创建 `users.module.ts`**

```ts
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { AuthModule, AppJwtService, JWT_OPTIONS } from '@helpplay/auth';

import { User, UserSchema } from './user.entity';
import { UsersController } from './users.controller';
import { UsersRepository } from './users.repository';
import { UsersService } from './users.service';
import { WechatClient } from './wechat.client';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
    AuthModule.forDownstream(),
  ],
  controllers: [UsersController],
  providers: [
    UsersService,
    UsersRepository,
    WechatClient,
    {
      provide: JWT_OPTIONS,
      useFactory: () => ({
        secret: process.env.JWT_SECRET!,
        accessTtl: process.env.JWT_ACCESS_TTL ?? '2h',
        refreshTtl: process.env.JWT_REFRESH_TTL ?? '7d',
      }),
    },
    AppJwtService,
  ],
})
export class UsersModule {}
```

- [ ] **Step 5：修改 `app.module.ts` 挂上数据库与用户模块**

```ts
import { Module } from '@nestjs/common';

import { AppConfigModule } from '@helpplay/config';
import { LoggerModule } from '@helpplay/logger';
import { AppMongoModule } from '@helpplay/mongo';

import { HealthController } from './health/health.controller';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    AppConfigModule,
    LoggerModule.forRoot('user-service'),
    AppMongoModule.forService(process.env.MONGO_DB_USER ?? 'hp_user'),
    UsersModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
```

- [ ] **Step 6：准备 `.env` 本地文件（复制自 `.env.example`）**

Run: `cp .env.example .env`
Expected: 创建 .env 文件；手动编辑确认 `JWT_SECRET` 长度 ≥ 16

- [ ] **Step 7：启动 user-service 验证登录端到端**

Run: `pnpm dev:infra` then `pnpm --filter @helpplay/user-service start:dev`

- [ ] **Step 8：调用登录接口验证**

Run: `curl -s -X POST http://localhost:3010/users/login/wechat -H 'Content-Type: application/json' -d '{"code":"testcode123"}'`
Expected: 返回 `{"code":0,"data":{"accessToken":"...","refreshToken":"...","userId":"...","role":"user"},...}`

- [ ] **Step 9：验证 /me（手动注入 header 模拟 gateway）**

Run: `curl -s http://localhost:3010/users/me -H 'x-user-id: <上一步的 userId>' -H 'x-user-role: user'`
Expected: 返回 `{"code":0,"data":{"userId":"...","nickname":"用户","avatarUrl":"","role":"user"},...}`

- [ ] **Step 10：访问 Swagger**

Run: 浏览器打开 `http://localhost:3010/api-docs`
Expected: 页面显示 users / health 两个 tag，接口可在线调试

- [ ] **Step 11：commit**

```bash
git add apps/user-service
git commit -m "feat(user-service): 增加 wx.login 登录接口和 /users/me，含 Swagger 注解"
```

---

### Task 18：apps/gateway 初始化（反代 + JWT 校验 + 限流 + Swagger 聚合）

**Files:**
- Create: `apps/gateway/package.json`
- Create: `apps/gateway/tsconfig.json`
- Create: `apps/gateway/tsconfig.build.json`
- Create: `apps/gateway/nest-cli.json`
- Create: `apps/gateway/src/main.ts`
- Create: `apps/gateway/src/app.module.ts`
- Create: `apps/gateway/src/health/health.controller.ts`
- Create: `apps/gateway/src/proxy/proxy.controller.ts`
- Create: `apps/gateway/src/proxy/proxy.service.ts`
- Create: `apps/gateway/src/proxy/proxy.module.ts`
- Create: `apps/gateway/src/docs/docs.controller.ts`

- [ ] **Step 1：创建 `apps/gateway/package.json`**

```json
{
  "name": "@helpplay/gateway",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "build": "nest build",
    "start": "node dist/main",
    "start:dev": "nest start --watch",
    "test": "jest --passWithNoTests",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "@helpplay/auth": "workspace:*",
    "@helpplay/config": "workspace:*",
    "@helpplay/exceptions": "workspace:*",
    "@helpplay/logger": "workspace:*",
    "@helpplay/swagger": "workspace:*",
    "@nestjs/common": "^10.4.4",
    "@nestjs/core": "^10.4.4",
    "@nestjs/platform-fastify": "^10.4.4",
    "@nestjs/swagger": "^7.4.2",
    "@nestjs/throttler": "^6.2.1",
    "axios": "^1.7.7",
    "reflect-metadata": "^0.2.2",
    "rxjs": "^7.8.1"
  },
  "devDependencies": {
    "@nestjs/cli": "^10.4.5",
    "@nestjs/testing": "^10.4.4",
    "@types/node": "^20.14.11",
    "jest": "^29.7.0",
    "ts-jest": "^29.2.5",
    "ts-node": "^10.9.2",
    "typescript": "^5.5.4"
  }
}
```

- [ ] **Step 2：创建 `apps/gateway/tsconfig.json` + `tsconfig.build.json` + `nest-cli.json`**

`tsconfig.json`:
```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "outDir": "./dist",
    "rootDir": "./src",
    "paths": { "@helpplay/*": ["../../libs/*/src"] }
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

`tsconfig.build.json`:
```json
{ "extends": "./tsconfig.json", "exclude": ["node_modules", "dist", "**/*.spec.ts"] }
```

`nest-cli.json`:
```json
{
  "collection": "@nestjs/schematics",
  "sourceRoot": "src",
  "compilerOptions": { "tsConfigPath": "tsconfig.build.json", "deleteOutDir": true }
}
```

- [ ] **Step 3：创建 `apps/gateway/src/health/health.controller.ts`**

```ts
import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('health')
@Controller()
export class HealthController {
  @Get('health')
  @ApiOperation({ summary: '健康检查' })
  health(): { status: string } {
    return { status: 'ok' };
  }
}
```

- [ ] **Step 4：创建 `apps/gateway/src/proxy/proxy.service.ts`**

```ts
import { Injectable, Logger } from '@nestjs/common';
import axios, { AxiosRequestConfig, Method } from 'axios';

interface ProxyRequest {
  method: Method;
  targetUrl: string;
  path: string;
  query: Record<string, unknown>;
  body: unknown;
  headers: Record<string, string>;
}

@Injectable()
export class ProxyService {
  private readonly logger = new Logger(ProxyService.name);

  async forward(req: ProxyRequest): Promise<{ status: number; data: unknown }> {
    const url = `${req.targetUrl}${req.path}`;
    const config: AxiosRequestConfig = {
      method: req.method,
      url,
      params: req.query,
      data: req.body,
      headers: req.headers,
      validateStatus: () => true,
      timeout: 5000,
    };
    this.logger.log(`[proxy] ${req.method} ${url}`);
    const resp = await axios.request(config);
    return { status: resp.status, data: resp.data };
  }
}
```

- [ ] **Step 5：创建 `apps/gateway/src/proxy/proxy.controller.ts`**

```ts
import { All, Controller, Req, Res, UseGuards } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';

import { JwtAuthGuard } from '@helpplay/auth';

import { ProxyService } from './proxy.service';

const INTERNAL_TOKEN = process.env.INTERNAL_TOKEN ?? 'change-me';

@ApiExcludeController()
@Controller()
export class ProxyController {
  constructor(private readonly proxy: ProxyService) {}

  @All('api/user-service/*')
  @UseGuards(JwtAuthGuard)
  async proxyUserService(@Req() req: any, @Res() res: any): Promise<void> {
    const target = process.env.USER_SERVICE_URL ?? 'http://localhost:3010';
    const url: string = req.raw?.url ?? req.url;
    const relative = url.replace(/^\/api\/user-service/, '');
    const headers = {
      'content-type': req.headers['content-type'] ?? 'application/json',
      'x-request-id': req.headers['x-request-id'],
      'x-user-id': req.user?.userId,
      'x-user-role': req.user?.role,
      'x-internal-token': INTERNAL_TOKEN,
    };
    const result = await this.proxy.forward({
      method: req.method,
      targetUrl: target,
      path: relative,
      query: req.query ?? {},
      body: req.body,
      headers,
    });
    res.status(result.status).send(result.data);
  }

  @All('auth/*')
  async proxyAuth(@Req() req: any, @Res() res: any): Promise<void> {
    const target = process.env.USER_SERVICE_URL ?? 'http://localhost:3010';
    const url: string = req.raw?.url ?? req.url;
    const relative = url.replace(/^\/auth/, '/users');
    const result = await this.proxy.forward({
      method: req.method,
      targetUrl: target,
      path: relative,
      query: req.query ?? {},
      body: req.body,
      headers: {
        'content-type': req.headers['content-type'] ?? 'application/json',
        'x-request-id': req.headers['x-request-id'],
        'x-internal-token': INTERNAL_TOKEN,
      },
    });
    res.status(result.status).send(result.data);
  }
}
```

- [ ] **Step 6：创建 `apps/gateway/src/proxy/proxy.module.ts`**

```ts
import { Module } from '@nestjs/common';

import { AuthModule } from '@helpplay/auth';

import { ProxyController } from './proxy.controller';
import { ProxyService } from './proxy.service';

@Module({
  imports: [
    AuthModule.forGateway({
      secret: process.env.JWT_SECRET!,
      accessTtl: process.env.JWT_ACCESS_TTL ?? '2h',
      refreshTtl: process.env.JWT_REFRESH_TTL ?? '7d',
    }),
  ],
  controllers: [ProxyController],
  providers: [ProxyService],
})
export class ProxyModule {}
```

- [ ] **Step 7：创建 `apps/gateway/src/docs/docs.controller.ts`**（Swagger 聚合占位，后续 Plan D 扩展）

```ts
import { Controller, Get, Redirect } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';

@ApiExcludeController()
@Controller()
export class DocsController {
  @Get('docs')
  @Redirect('/api-docs', 302)
  docs(): void {
    // redirect to gateway's own swagger; Plan D 接入多服务聚合
  }
}
```

- [ ] **Step 8：创建 `apps/gateway/src/app.module.ts`**

```ts
import { Module } from '@nestjs/common';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';

import { AppConfigModule } from '@helpplay/config';
import { LoggerModule } from '@helpplay/logger';

import { DocsController } from './docs/docs.controller';
import { HealthController } from './health/health.controller';
import { ProxyModule } from './proxy/proxy.module';

@Module({
  imports: [
    AppConfigModule,
    LoggerModule.forRoot('gateway'),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 300 }]),
    ProxyModule,
  ],
  controllers: [HealthController, DocsController],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
```

- [ ] **Step 9：创建 `apps/gateway/src/main.ts`**

```ts
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';

import { AllExceptionsFilter, ResponseInterceptor } from '@helpplay/exceptions';
import { setupSwagger } from '@helpplay/swagger';

import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestFastifyApplication>(AppModule, new FastifyAdapter({ logger: false }));
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.useGlobalFilters(new AllExceptionsFilter());
  app.useGlobalInterceptors(new ResponseInterceptor());
  setupSwagger(app, { title: 'helpplay gateway', path: 'api-docs' });
  const port = Number(process.env.GATEWAY_PORT ?? 3000);
  await app.listen(port, '0.0.0.0');
  console.warn(`[gateway] listening on ${port}`);
}

void bootstrap();
```

- [ ] **Step 10：安装依赖并启动两个服务**

Run:
```bash
pnpm install
pnpm dev:infra
# terminal 1
pnpm --filter @helpplay/user-service start:dev
# terminal 2
pnpm --filter @helpplay/gateway start:dev
```

Expected: `[user-service] listening on 3010`、`[gateway] listening on 3000`

- [ ] **Step 11：端到端验证**

Run:
```bash
# 1. 通过 gateway 登录
TOKEN=$(curl -s -X POST http://localhost:3000/auth/login/wechat \
  -H 'Content-Type: application/json' \
  -d '{"code":"testcode"}' | node -e "let d='';process.stdin.on('data',c=>d+=c).on('end',()=>console.log(JSON.parse(d).data.accessToken))")
echo "TOKEN=$TOKEN"

# 2. 用 token 访问受保护接口
curl -s http://localhost:3000/api/user-service/users/me \
  -H "Authorization: Bearer $TOKEN"
```

Expected:
- 第一条返回非空 TOKEN
- 第二条返回 `{"code":0,"data":{"userId":"...","nickname":"用户","avatarUrl":"","role":"user"},...}`

- [ ] **Step 12：无 token 验证 401**

Run: `curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/api/user-service/users/me`
Expected: `401`

- [ ] **Step 13：限流验证**

Run: `for i in $(seq 1 310); do curl -s -o /dev/null -w "%{http_code} " http://localhost:3000/health; done`
Expected: 前 300 次 200，之后出现 429

- [ ] **Step 14：commit**

```bash
git add apps/gateway pnpm-lock.yaml
git commit -m "feat(gateway): 初始化 Fastify 网关，JWT 校验 + 反代 user-service + throttler 限流"
```

---

### Task 19：GitHub Actions 基础 CI

**Files:**
- Create: `.github/workflows/ci.yml`

- [ ] **Step 1：创建 `.github/workflows/ci.yml`**

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  lint-typecheck-test:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v4

      - uses: pnpm/action-setup@v4
        with:
          version: 9

      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'pnpm'

      - name: Install dependencies
        run: pnpm install --frozen-lockfile

      - name: Lint
        run: pnpm lint

      - name: Typecheck
        run: pnpm typecheck

      - name: Unit tests
        run: pnpm test

      - name: Build apps
        run: pnpm build

      - name: Upload coverage (if exists)
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: coverage
          path: '**/coverage/**'
          if-no-files-found: ignore
```

- [ ] **Step 2：本地复跑所有验证命令确保与 CI 一致**

Run: `pnpm lint && pnpm typecheck && pnpm test && pnpm build`
Expected: 全部通过；若 build 因缺少 `dist` 目录清理报错，正常，只要最终退出码 0

- [ ] **Step 3：commit**

```bash
git add .github/workflows/ci.yml
git commit -m "ci: 建立 GitHub Actions 流水线（lint + typecheck + test + build）"
```

---

### Task 20：README 快速启动章节补全 + Plan A 验收

**Files:**
- Modify: `README.md`

- [ ] **Step 1：在 README.md "本地开发"章节后补充 "Plan A 端到端验证" 章节**

在 `README.md` 的 `## 🛠️ 本地开发（脚手架期完成后可用）` 代码块之后插入新内容：

```markdown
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
```

- [ ] **Step 2：运行 Plan A 验收清单**

完整检查：

- [ ] `pnpm install` 一次通过
- [ ] `pnpm dev:infra` 4 个容器 healthy
- [ ] `pnpm lint` / `pnpm typecheck` / `pnpm test` 全绿
- [ ] user-service 和 gateway 本地可启动，`/health` 返回 200
- [ ] `POST /auth/login/wechat` 返回 accessToken
- [ ] 带 token 访问 `GET /api/user-service/users/me` 返回统一响应
- [ ] 不带 token 访问返回 401 + 错误码 `COMMON.UNAUTHORIZED`
- [ ] 访问 `http://localhost:3010/api-docs` 和 `http://localhost:3000/api-docs` 有 Swagger UI
- [ ] Husky pre-commit / commit-msg 钩子生效（尝试提交非 Conventional Commits 格式会被拒）
- [ ] GitHub Actions workflow 文件语法正确

- [ ] **Step 3：commit**

```bash
git add README.md
git commit -m "docs: 补充 README Plan A 端到端验证章节"
```

---

## 自检

1. **Spec coverage**：本 Plan 覆盖 spec §5 技术选型、§6 目录结构（核心 libs + 2 个 app）、§8.3 鉴权、§8.5 Swagger、§8.6 响应格式、§8.8 日志与 traceId、§11 CI 基础、§15 脚手架验收中 5 / 12 条；剩余验收条目（10 微服务全启动、Grafana、Jaeger、Prometheus、ws-gateway）由后续 Plan B/C/D 覆盖。
2. **Placeholder scan**：无 TBD/TODO，所有代码块完整。
3. **Type consistency**：`AuthUser` / `JwtPayload` / `AuthRole` 从 Task 13 起贯穿，gateway 反代注入的 `x-user-id / x-user-role` 头与 `HeaderUserGuard` 消费一致，登录返回结构与 `AuthResponseDto` 一致。
4. **依赖拓扑**：libs/auth → libs/exceptions；apps/user-service 依赖所有 libs；apps/gateway 依赖 auth / exceptions / swagger / logger / config；与 package.json 一致。

---

## 执行交接

Plan A 已写入 `docs/superpowers/plans/2026-04-22-scaffold-phase-a.md`，共 20 个 Task。
