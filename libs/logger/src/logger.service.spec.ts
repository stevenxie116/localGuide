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
