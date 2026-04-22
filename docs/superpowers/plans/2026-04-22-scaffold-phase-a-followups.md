# Plan A 合入后遗留 TODO

> 由 final code review (2026-04-22) 产生，合入 main 后逐项处理或纳入 Plan B 范围。

## Plan B 启动前必修（防越权）

- [ ] `libs/auth` 的 `AppJwtService.verify()` 增加 `type !== 'refresh'` 校验。当前 refresh token 的 payload 含 `type: 'refresh'` 字段但 verify 未检查，可能被当 access token 使用。Plan B 实现 refresh 刷新接口时一并加严。

## Plan B 建议修复（部署友好性）

- [ ] `apps/gateway` 补 `GET /ready` 端点（liveness vs readiness 分离）
- [ ] `libs/mongo/mongo.module.ts` 去掉 `?? 'mongodb://localhost:27017'` fallback，完全依赖 joi 校验
- [ ] `apps/user-service/wechat.client.ts` 增加 OnModuleInit，运行在 WX_MOCK 模式时打启动级别 WARN
- [ ] `apps/gateway/proxy.controller.ts` 手写 401 响应改为抛 `BusinessException(ErrorCodes.COMMON.UNAUTHORIZED)`，去除 `@Res()` 依赖

## 待 Docker 可用后验证

- [ ] `pnpm dev:infra` 4 个容器 healthcheck 通过
- [ ] user-service / gateway 本地启动 /health 返回 200
- [ ] 端到端 wx.login mock → JWT → /users/me 流程
- [ ] Mongo/Redis/RabbitMQ 连接层真实通路（Plan A 只做了 mock 单测）
