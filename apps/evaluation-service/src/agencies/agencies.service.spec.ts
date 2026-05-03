import { describe, expect, it, jest } from '@jest/globals';

import type { AgenciesRepository } from './agencies.repository';
import { AgenciesService } from './agencies.service';
import type { Agency } from './agency.entity';

const baseAgency: Agency = {
  agencyId: 'ag_1001',
  name: '张宇',
  avatar: '',
  phone: '17500003450',
  passwordHint: '',
  boundUser: {
    userId: '3350',
    nickname: 'A17584723450张宇家电软装清洗',
    avatar: '',
    gender: 'male',
  },
  gender: 'unknown',
  serviceProvince: '贵州省',
  serviceCity: '贵阳市',
  idCardNo: '530102199001011234',
  commissionRate: 10,
  pendingSettlementAmount: 0,
  totalOrderCount: 0,
  distributorCount: 0,
  userCount: 0,
  escortCount: 0,
  totalIncome: 0,
  totalWithdrawAmount: 0,
  disabled: true,
  cooperationStartedAt: '2026-04-03 10:54:58',
  registeredAt: '2026-04-03 10:54:58',
  latestLoginIp: '',
  latestLoginAt: '',
  subordinates: {
    distributors: [],
    escorts: [],
    merchants: [],
    users: [],
  },
  createdAt: '2026-04-03 10:54:58',
  updatedAt: '2026-04-03 10:54:58',
};

function createRepositoryMock(rows: Agency[]) {
  return {
    createAgency: jest.fn<() => Promise<Agency>>().mockResolvedValue(rows[0] as Agency),
    deleteByAgencyId: jest.fn<() => Promise<boolean>>().mockResolvedValue(true),
    findByAgencyId: jest.fn<() => Promise<Agency | null>>().mockResolvedValue(rows[0] as Agency),
    findForAdmin: jest.fn<() => Promise<Agency[]>>().mockResolvedValue(rows),
    updateAgency: jest.fn<() => Promise<Agency | null>>().mockResolvedValue(rows[0] as Agency),
    updateDisabled: jest.fn<() => Promise<Agency | null>>().mockResolvedValue({
      ...(rows[0] as Agency),
      disabled: false,
    }),
  } as unknown as jest.Mocked<AgenciesRepository>;
}

describe('AgenciesService', () => {
  it('returns filtered agency list and detail', async () => {
    const repository = createRepositoryMock([baseAgency]);
    const service = new AgenciesService(repository);

    const list = await service.list({
      city: '贵阳市',
      disabled: 'true',
      name: '张宇',
      phone: '175',
    });
    const detail = await service.detail('ag_1001');

    expect(repository.findForAdmin).toHaveBeenCalledWith({
      city: '贵阳市',
      cooperationFrom: undefined,
      cooperationTo: undefined,
      disabled: true,
      name: '张宇',
      phone: '175',
    });
    expect(repository.findByAgencyId).toHaveBeenCalledWith('ag_1001');
    expect(list[0]?.agencyId).toBe('ag_1001');
    expect(detail.agencyId).toBe('ag_1001');
  });

  it('creates, updates, toggles disabled state, and deletes agencies', async () => {
    const repository = createRepositoryMock([baseAgency]);
    const service = new AgenciesService(repository);

    await service.create({
      boundUserId: '3350',
      city: '贵阳市',
      commissionRate: 10,
      gender: 'unknown',
      idCardNo: '530102199001011234',
      name: '张宇',
      password: '',
      phone: '17500003450',
      province: '贵州省',
    });
    await service.update('ag_1001', {
      city: '昆明市',
      name: '田',
      phone: '17600000176',
      province: '云南省',
    });
    const status = await service.toggleStatus('ag_1001', { disabled: false });
    const deleted = await service.delete('ag_1001');

    expect(repository.createAgency).toHaveBeenCalled();
    expect(repository.updateAgency).toHaveBeenCalledWith(
      'ag_1001',
      expect.objectContaining({ name: '田' }),
    );
    expect(repository.updateDisabled).toHaveBeenCalledWith('ag_1001', false);
    expect(repository.deleteByAgencyId).toHaveBeenCalledWith('ag_1001');
    expect(status.disabled).toBe(false);
    expect(deleted).toEqual({ deleted: true });
  });
});
