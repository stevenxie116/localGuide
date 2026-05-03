import { describe, expect, it, jest } from '@jest/globals';

import type { SystemNotice } from './system-notice.entity';
import type { SystemNoticesRepository } from './system-notices.repository';
import { SystemNoticesService } from './system-notices.service';

const baseNotice: SystemNotice = {
  noticeId: 'sn_1001',
  title: '系统通知',
  imageUrl: 'https://example.com/notice.jpg',
  jumpUrl: '/notice/1',
  visible: true,
  startAt: '2026-04-29 08:00:00',
  endAt: '2026-04-30 08:00:00',
  createdAt: '2026-04-29 07:59:00',
  updatedAt: '2026-04-29 07:59:00',
};

function createRepositoryMock(rows: SystemNotice[]) {
  return {
    createNotice: jest.fn<() => Promise<SystemNotice>>().mockResolvedValue(baseNotice),
    deleteByNoticeId: jest.fn<() => Promise<boolean>>().mockResolvedValue(true),
    findForAdmin: jest.fn<() => Promise<SystemNotice[]>>().mockResolvedValue(rows),
    updateByNoticeId: jest.fn<() => Promise<SystemNotice | null>>().mockResolvedValue({
      ...baseNotice,
      visible: false,
    }),
  } as unknown as jest.Mocked<SystemNoticesRepository>;
}

describe('SystemNoticesService', () => {
  it('returns system notices filtered by title', async () => {
    const repository = createRepositoryMock([baseNotice]);
    const service = new SystemNoticesService(repository);

    const result = await service.adminList({ title: '通知' });

    expect(repository.findForAdmin).toHaveBeenCalledWith({
      title: '通知',
    });
    expect(result.notices[0]?.noticeId).toBe('sn_1001');
  });

  it('creates, updates, and deletes system notices', async () => {
    const repository = createRepositoryMock([baseNotice]);
    const service = new SystemNoticesService(repository);

    const created = await service.create({
      title: '系统通知',
      imageUrl: 'https://example.com/notice.jpg',
      jumpUrl: '/notice/1',
      visible: true,
      startAt: '2026-04-29 08:00:00',
      endAt: '2026-04-30 08:00:00',
    });
    const updated = await service.update('sn_1001', { visible: false });
    const deleted = await service.delete('sn_1001');

    expect(created.noticeId).toBe('sn_1001');
    expect(updated.visible).toBe(false);
    expect(repository.deleteByNoticeId).toHaveBeenCalledWith('sn_1001');
    expect(deleted).toEqual({ deleted: true });
  });

  it('allows creating system notices with optional media and display-time fields omitted', async () => {
    const repository = createRepositoryMock([baseNotice]);
    const service = new SystemNoticesService(repository);

    const created = await service.create({
      title: '仅标题公告',
      visible: true,
    });

    expect(repository.createNotice).toHaveBeenCalled();
    expect(created.noticeId).toBe('sn_1001');
  });
});
