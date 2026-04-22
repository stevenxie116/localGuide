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
      TOKEN_EXPIRED: {
        http: 401,
        code: 'USER.AUTH.TOKEN_EXPIRED',
        message: '登录已过期，请重新登录',
      },
      TOKEN_INVALID: { http: 401, code: 'USER.AUTH.TOKEN_INVALID', message: 'Token 无效' },
      WECHAT_CODE_INVALID: {
        http: 400,
        code: 'USER.AUTH.WECHAT_CODE_INVALID',
        message: '微信 code 无效或已被使用',
      },
      PHONE_ALREADY_REGISTERED: {
        http: 409,
        code: 'USER.AUTH.PHONE_ALREADY_REGISTERED',
        message: '手机号已注册',
      },
    },
    PROFILE: {
      NOT_FOUND: { http: 404, code: 'USER.PROFILE.NOT_FOUND', message: '用户不存在' },
    },
  },
} as const;

export type ErrorDef = { http: number; code: string; message: string };
