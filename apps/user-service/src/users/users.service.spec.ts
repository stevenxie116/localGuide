import { BusinessException } from '@helpplay/exceptions';

import { UsersRepository } from './users.repository';
import { UsersService } from './users.service';
import { WechatClient } from './wechat.client';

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

describe('UsersService.getProfile', () => {
  const findById = jest.fn();
  const repo = { findById } as unknown as UsersRepository;
  const wechat = { code2session: jest.fn() } as unknown as WechatClient;

  beforeEach(() => jest.clearAllMocks());

  it('找到用户时返回 User', async () => {
    findById.mockResolvedValue({ _id: 'u1', openId: 'o', role: 'user' });
    const svc = new UsersService(repo, wechat);
    const u = await svc.getProfile('u1');
    expect(u._id).toBe('u1');
  });

  it('未找到时抛 USER.PROFILE.NOT_FOUND', async () => {
    findById.mockResolvedValue(null);
    const svc = new UsersService(repo, wechat);
    await expect(svc.getProfile('unknown')).rejects.toMatchObject({
      errorCode: 'USER.PROFILE.NOT_FOUND',
    });
  });
});
