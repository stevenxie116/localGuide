import { describe, expect, it, jest } from '@jest/globals';

import type { Distributor } from './distributor.entity';
import type { DistributorsRepository } from './distributors.repository';
import { DistributorsService } from './distributors.service';

const baseDistributor: Distributor = {
  distributorId: 'ds_1001',
  displayName: '任佳田',
  realName: '任佳田',
  avatar: '',
  phone: '13200004206',
  boundUser: {
    userId: 'u_1001',
    nickname: '爱观山',
    avatar: '',
    gender: 'male',
  },
  gender: 'unknown',
  birthday: '',
  idCardNo: '',
  city: '无',
  province: '',
  parentDistributor: undefined,
  agency: undefined,
  balance: 0,
  disabled: true,
  auditStatus: 'approved',
  totalOrderCount: 0,
  userCount: 0,
  escortCount: 0,
  totalIncome: 0,
  totalWithdrawAmount: 0,
  cooperationStartedAt: '2025-12-13 04:51:40',
  auditedAt: '2025-12-18 16:29:05',
  latestLoginIp: '',
  latestLoginAt: '',
  rewardSettings: {
    directEscortRewardRate: 0,
    directGroupRewardRate: 0,
    directUserRewardRate: 0,
    indirectEscortRewardRate: 0,
    indirectGroupRewardRate: 0,
    indirectUserRewardRate: 0,
  },
  subordinates: {
    escorts: [],
    users: [],
  },
  createdAt: '2025-12-13 04:51:40',
  updatedAt: '2025-12-18 16:29:05',
};

function createRepositoryMock(rows: Distributor[]) {
  return {
    createDistributor: jest
      .fn<() => Promise<Distributor>>()
      .mockResolvedValue(rows[0] as Distributor),
    deleteByDistributorId: jest.fn<() => Promise<boolean>>().mockResolvedValue(true),
    findByDistributorId: jest
      .fn<() => Promise<Distributor | null>>()
      .mockResolvedValue(rows[0] as Distributor),
    findForAdmin: jest.fn<() => Promise<Distributor[]>>().mockResolvedValue(rows),
    updateDisabled: jest.fn<() => Promise<Distributor | null>>().mockResolvedValue({
      ...(rows[0] as Distributor),
      disabled: false,
    }),
    updateDistributor: jest
      .fn<() => Promise<Distributor | null>>()
      .mockResolvedValue(rows[0] as Distributor),
  } as unknown as jest.Mocked<DistributorsRepository>;
}

describe('DistributorsService', () => {
  it('returns filtered distributor list and detail', async () => {
    const repository = createRepositoryMock([baseDistributor]);
    const service = new DistributorsService(repository);

    const list = await service.list({ agencyKeyword: '陈晨', city: '昆明市', keyword: '任佳田' });
    const detail = await service.detail('ds_1001');

    expect(repository.findForAdmin).toHaveBeenCalledWith({
      agencyKeyword: '陈晨',
      city: '昆明市',
      cooperationFrom: undefined,
      cooperationTo: undefined,
      disabled: undefined,
      keyword: '任佳田',
    });
    expect(repository.findByDistributorId).toHaveBeenCalledWith('ds_1001');
    expect(list[0]?.distributorId).toBe('ds_1001');
    expect(detail.distributorId).toBe('ds_1001');
  });

  it('creates, updates, toggles status, and deletes distributors', async () => {
    const repository = createRepositoryMock([baseDistributor]);
    const service = new DistributorsService(repository);

    await service.create({
      auditStatus: 'approved',
      birthDate: '',
      boundAgencyId: '',
      boundCity: '昆明市',
      boundUserId: 'u_1001',
      directEscortRewardRate: 0,
      directGroupRewardRate: 0,
      directUserRewardRate: 0,
      disabled: false,
      displayName: '任佳田',
      gender: 'unknown',
      idCardNo: '',
      indirectEscortRewardRate: 0,
      indirectGroupRewardRate: 0,
      indirectUserRewardRate: 0,
      parentDistributorId: '',
      password: '',
      phone: '13200004206',
      realName: '任佳田',
    });
    await service.update('ds_1001', { displayName: '齐铭泽', phone: '19900001671' });
    const status = await service.toggleStatus('ds_1001', { disabled: false });
    const deleted = await service.delete('ds_1001');

    expect(repository.createDistributor).toHaveBeenCalled();
    expect(repository.updateDistributor).toHaveBeenCalledWith(
      'ds_1001',
      expect.objectContaining({ displayName: '齐铭泽' }),
    );
    expect(repository.updateDisabled).toHaveBeenCalledWith('ds_1001', false);
    expect(repository.deleteByDistributorId).toHaveBeenCalledWith('ds_1001');
    expect(status.disabled).toBe(false);
    expect(deleted).toEqual({ deleted: true });
  });
});
