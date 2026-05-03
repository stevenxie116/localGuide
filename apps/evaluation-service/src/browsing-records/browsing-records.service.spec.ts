import { describe, expect, it, jest } from '@jest/globals';

import type { BrowsingRecord } from './browsing-record.entity';
import type { BrowsingRecordsRepository } from './browsing-records.repository';
import { BrowsingRecordsService } from './browsing-records.service';

const baseRecord: BrowsingRecord = {
  browseRecordId: 'br_1001',
  user: {
    userId: 'u_1001',
    nickname: 'luminous',
    avatar: '',
    phone: '13800001111',
  },
  post: {
    postId: 'dp_1001',
    content: '如果时间能倒退',
    coverUrl: 'https://example.com/cover.jpg',
    mediaUrl: 'https://example.com/video.mp4',
    dynamicType: 'video',
  },
  latestViewedAt: '2026-04-29 08:02:01',
  firstViewedAt: '2026-04-29 08:02:02',
  createdAt: '2026-04-29 08:02:01',
  updatedAt: '2026-04-29 08:02:02',
};

function createRepositoryMock(rows: BrowsingRecord[]) {
  return {
    deleteByBrowseRecordId: jest.fn<() => Promise<boolean>>().mockResolvedValue(true),
    findForAdmin: jest.fn<() => Promise<BrowsingRecord[]>>().mockResolvedValue(rows),
  } as unknown as jest.Mocked<BrowsingRecordsRepository>;
}

describe('BrowsingRecordsService', () => {
  it('returns browsing records filtered by user keyword', async () => {
    const repository = createRepositoryMock([baseRecord]);
    const service = new BrowsingRecordsService(repository);

    const result = await service.list({ userKeyword: 'luminous' });

    expect(repository.findForAdmin).toHaveBeenCalledWith({
      userKeyword: 'luminous',
    });
    expect(result[0]?.browseRecordId).toBe('br_1001');
  });

  it('deletes browsing records by record id', async () => {
    const repository = createRepositoryMock([baseRecord]);
    const service = new BrowsingRecordsService(repository);

    const result = await service.delete('br_1001');

    expect(repository.deleteByBrowseRecordId).toHaveBeenCalledWith('br_1001');
    expect(result).toEqual({ deleted: true });
  });
});
