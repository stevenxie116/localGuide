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
