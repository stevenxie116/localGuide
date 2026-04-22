import { UsersRepository } from './users.repository';

describe('UsersRepository', () => {
  const chain = { lean: jest.fn().mockReturnThis(), exec: jest.fn() };
  const model: Record<string, jest.Mock> = {
    findOne: jest.fn(() => chain),
    create: jest.fn(),
  };
  const repo = new UsersRepository(model as never);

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
