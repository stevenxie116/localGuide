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
    expect(
      ((service as unknown as Record<string, unknown>).client as { set: jest.Mock }).set,
    ).toHaveBeenCalledWith('k', 'v', 'EX', 60);
  });

  it('exists 返回 true 当 key 存在', async () => {
    await expect(service.exists('k')).resolves.toBe(true);
  });

  it('onModuleDestroy 调用 quit', async () => {
    await service.onModuleDestroy();
    expect(
      ((service as unknown as Record<string, unknown>).client as { quit: jest.Mock }).quit,
    ).toHaveBeenCalled();
  });
});
