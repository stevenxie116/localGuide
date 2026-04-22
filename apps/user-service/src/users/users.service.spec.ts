import { BusinessException } from '@helpplay/exceptions';

import { UsersService } from './users.service';

describe('UsersService.loginByWechat', () => {
  const findByOpenId = jest.fn();
  const create = jest.fn();
  const code2session = jest.fn();

  const repo = { findByOpenId, create } as never;
  const wechat = { code2session } as never;
  const svc = new UsersService(repo, wechat);

  beforeEach(() => jest.clearAllMocks());

  it('code 无效时抛 WECHAT_CODE_INVALID', async () => {
    code2session.mockRejectedValue(new Error('bad code'));
    await expect(svc.loginByWechat('badcode')).rejects.toBeInstanceOf(BusinessException);
  });

  it('openId 已存在则返回现有用户', async () => {
    code2session.mockResolvedValue({ openId: 'o1' });
    findByOpenId.mockResolvedValue({ _id: 'u1', openId: 'o1', role: 'user' });
    const u = await svc.loginByWechat('c1');
    expect(u._id).toBe('u1');
    expect(create).not.toHaveBeenCalled();
  });

  it('openId 不存在则创建新用户并返回', async () => {
    code2session.mockResolvedValue({ openId: 'o2' });
    findByOpenId.mockResolvedValue(null);
    create.mockResolvedValue({ _id: 'u2', openId: 'o2', role: 'user' });
    const u = await svc.loginByWechat('c2');
    expect(create).toHaveBeenCalledWith({ openId: 'o2', role: 'user', active: true });
    expect(u._id).toBe('u2');
  });
});
