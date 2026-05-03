import { describe, expect, it, jest } from '@jest/globals';

import type { ActivitiesRepository } from './activities.repository';
import { ActivitiesService } from './activities.service';
import type { Activity } from './activity.entity';

const baseActivity: Activity = {
  activityId: 'activity_1001',
  numericId: 64,
  title: '单身交流局',
  categoryId: 'act_1001',
  categoryName: '休闲娱乐',
  photoUrl: 'https://example.com/activity.jpg',
  status: 'ended',
  location: '深圳市南山区',
  participationType: 'unlimited',
  maleLimit: 0,
  femaleLimit: 0,
  totalLimit: 11,
  registeredTotal: 0,
  registeredFemale: 0,
  registeredMale: 0,
  auditStatus: 'pending',
  displayStatus: true,
  activityDate: '2026-03-25',
  startTime: '2026-03-25 10:00:00',
  endTime: '2026-03-26 09:00:00',
  refundPolicy: '活动开始前6小时',
  userName: '阿明',
  userAvatar: '',
  createdAt: '2026-05-02 10:00:00',
  updatedAt: '2026-05-02 10:00:00',
};

function createRepositoryMock(rows: Activity[]) {
  return {
    createActivity: jest.fn<() => Promise<Activity>>().mockResolvedValue(baseActivity),
    deleteByActivityId: jest.fn<() => Promise<boolean>>().mockResolvedValue(true),
    findForAdmin: jest.fn<() => Promise<Activity[]>>().mockResolvedValue(rows),
    nextNumericId: jest.fn<() => Promise<number>>().mockResolvedValue(64),
    updateByActivityId: jest.fn<() => Promise<Activity | null>>().mockResolvedValue({
      ...baseActivity,
      displayStatus: false,
    }),
  } as unknown as jest.Mocked<ActivitiesRepository>;
}

describe('ActivitiesService', () => {
  it('returns activities filtered by title, category, and audit status', async () => {
    const repository = createRepositoryMock([baseActivity]);
    const service = new ActivitiesService(repository);

    const result = await service.adminList({
      title: '单身交流',
      categoryId: 'act_1001',
      auditStatus: 'pending',
    });

    expect(repository.findForAdmin).toHaveBeenCalledWith({
      title: '单身交流',
      categoryId: 'act_1001',
      auditStatus: 'pending',
    });
    expect(result.activities[0]?.activityId).toBe('activity_1001');
  });

  it('creates, updates, and deletes activities', async () => {
    const repository = createRepositoryMock([baseActivity]);
    const service = new ActivitiesService(repository);

    const created = await service.create({
      title: '单身交流局',
      categoryId: 'act_1001',
      categoryName: '休闲娱乐',
      photoUrl: 'https://example.com/activity.jpg',
      status: 'ended',
      location: '深圳市南山区',
      participationType: 'unlimited',
      maleLimit: 0,
      femaleLimit: 0,
      totalLimit: 11,
      registeredTotal: 0,
      registeredFemale: 0,
      registeredMale: 0,
      auditStatus: 'pending',
      displayStatus: true,
      activityDate: '2026-03-25',
      startTime: '2026-03-25 10:00:00',
      endTime: '2026-03-26 09:00:00',
      refundPolicy: '活动开始前6小时',
      userName: '阿明',
      userAvatar: '',
    });
    const updated = await service.update('activity_1001', { displayStatus: false });
    const deleted = await service.delete('activity_1001');

    expect(repository.createActivity).toHaveBeenCalled();
    expect(created.activityId).toBe('activity_1001');
    expect(repository.updateByActivityId).toHaveBeenCalledWith('activity_1001', {
      displayStatus: false,
    });
    expect(updated.displayStatus).toBe(false);
    expect(repository.deleteByActivityId).toHaveBeenCalledWith('activity_1001');
    expect(deleted).toEqual({ deleted: true });
  });
});
