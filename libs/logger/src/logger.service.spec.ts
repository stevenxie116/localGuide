import { AppLoggerService } from './logger.service';
import { requestContextStorage } from './request-context';

describe('AppLoggerService', () => {
  it('在请求上下文内记录的日志包含 requestId', () => {
    const logger = new AppLoggerService('test-service');
    const writeSpy = jest.spyOn(
      (logger as unknown as Record<string, unknown>).logger as {
        info: (...args: unknown[]) => void;
      },
      'info',
    );
    requestContextStorage.run({ requestId: 'abc123', userId: 'u1' }, () => {
      logger.log('hello');
    });
    expect(writeSpy).toHaveBeenCalledWith(
      'hello',
      expect.objectContaining({ requestId: 'abc123', userId: 'u1' }),
    );
  });

  it('在上下文外记录的日志不包含 requestId', () => {
    const logger = new AppLoggerService('test-service');
    const writeSpy = jest.spyOn(
      (logger as unknown as Record<string, unknown>).logger as {
        warn: (...args: unknown[]) => void;
      },
      'warn',
    );
    logger.warn('no context');
    expect(writeSpy).toHaveBeenCalledWith('no context', {});
  });
});

describe('error() production 脱敏', () => {
  const origEnv = process.env.NODE_ENV;
  afterAll(() => {
    process.env.NODE_ENV = origEnv;
  });

  it('生产期 trace 不写入结构化 meta', () => {
    process.env.NODE_ENV = 'production';
    const logger = new AppLoggerService('svc');
    const writeSpy = jest.spyOn(
      (logger as unknown as Record<string, unknown>).logger as {
        error: (...args: unknown[]) => void;
      },
      'error',
    );
    logger.error('boom', 'Error: oops\n  at file.ts:1');
    const call = writeSpy.mock.calls[0];
    const meta = call?.[1] as Record<string, unknown>;
    expect(meta?.trace).toBeUndefined();
    expect(String(call?.[0])).toContain('Error: oops');
  });

  it('开发期 trace 写入结构化 meta', () => {
    process.env.NODE_ENV = 'development';
    const logger = new AppLoggerService('svc');
    const writeSpy = jest.spyOn(
      (logger as unknown as Record<string, unknown>).logger as {
        error: (...args: unknown[]) => void;
      },
      'error',
    );
    logger.error('boom', 'Error: oops');
    const call = writeSpy.mock.calls[0];
    const meta = call?.[1] as Record<string, unknown>;
    expect(meta?.trace).toBe('Error: oops');
  });
});
