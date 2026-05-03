import { describe, expect, it, jest } from '@jest/globals';

import type { Escort } from './escort.entity';
import type { EscortsRepository } from './escorts.repository';
import { EscortsService } from './escorts.service';

const baseEscort: Escort = {
  escortId: 'e_1001',
  boundUser: {
    userId: 'u_1001',
    nickname: 'Mia',
    avatar: '',
    gender: 'female',
  },
  avatar: '',
  nickname: 'Mia',
  passwordHint: '',
  level: 'V1',
  groupName: 'Gold',
  serviceCity: 'Hangzhou',
  serviceProvince: 'Zhejiang',
  phone: '13900000001',
  gender: 'female',
  lifePhotos: [],
  coverVideoUrl: '',
  talentVideos: [],
  realName: '',
  idCardNo: '',
  idCardPortraitImage: '',
  idCardEmblemImage: '',
  birthDate: '',
  height: 0,
  weight: 0,
  tags: [],
  education: '',
  qualificationCertificate: '',
  receivingOpen: true,
  workStartTime: '09:00',
  workEndTime: '18:00',
  boundServiceIds: [],
  sort: 0,
  virtualOrderCount: 0,
  wechatId: '',
  wechatUnlockPrice: 0,
  agencyId: '',
  agencyName: '',
  distributorId: '',
  distributorName: '',
  reviewStatus: 'approved',
  accountStatus: 'active',
  onlineStatus: 'online',
  recommended: false,
  rating: 0,
  commissionBalance: 0,
  totalOrderCount: 0,
  totalIncome: 0,
  createdAt: '2026-05-02 12:00:00',
  updatedAt: '2026-05-02 12:00:00',
};

function createRepositoryMock(rows: Escort[]) {
  return {
    findForAdmin: jest.fn<() => Promise<Escort[]>>().mockResolvedValue(rows),
  } as unknown as jest.Mocked<EscortsRepository>;
}

describe('EscortsService', () => {
  it('returns talent category admission standards', async () => {
    const service = new EscortsService(createRepositoryMock([]));

    const result = await service.categories();

    expect(result).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          categoryId: expect.any(String),
          admissionStandard: expect.any(String),
          enabled: true,
          name: expect.any(String),
        }),
      ]),
    );
  });

  it('returns operation overview with level configs, groups, and live locations', async () => {
    const repository = createRepositoryMock([baseEscort]);
    const service = new EscortsService(repository);

    const result = await service.operationOverview();

    expect(repository.findForAdmin).toHaveBeenCalledWith({});
    expect(result.levelConfigs).toHaveLength(5);
    expect(result.groups).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          displayStatus: 'visible',
          groupId: expect.any(String),
        }),
      ]),
    );
    expect(result.locations).toEqual([
      expect.objectContaining({
        city: 'Hangzhou',
        escortId: 'e_1001',
        nickname: 'Mia',
        workStatus: 'online',
      }),
    ]);
  });

  it('allows the admin list category filter used by the web page', async () => {
    const repository = createRepositoryMock([baseEscort]);
    const service = new EscortsService(repository);

    await service.list({ category: 'city-walk' } as Parameters<EscortsService['list']>[0]);

    expect(repository.findForAdmin).toHaveBeenCalledWith(
      expect.objectContaining({
        category: 'city-walk',
      }),
    );
  });
});
