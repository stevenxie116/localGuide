import { describe, expect, it, jest } from '@jest/globals';

import type { DynamicPost } from './dynamic-post.entity';
import type { DynamicPostsRepository } from './dynamic-posts.repository';
import { DynamicPostsService } from './dynamic-posts.service';

const basePost: DynamicPost = {
  postId: 'dp_1001',
  author: {
    escortId: 'e_1001',
    nickname: '刘女士',
    avatar: '',
    gender: 'female',
    age: 24,
  },
  content: '海边的风，远方',
  mediaUrl: 'https://example.com/video.mp4',
  coverUrl: 'https://example.com/cover.jpg',
  longitude: 102.82147,
  latitude: 24.88554,
  address: '昆明市呈贡区政府(道路北路)',
  viewCount: 298,
  likeCount: 5,
  recommended: true,
  dataType: 'live',
  auditStatus: 'approved',
  dynamicType: 'video',
  virtual: false,
  rejectReason: '',
  createdAt: '2026-04-29 09:00:00',
  updatedAt: '2026-04-29 09:00:00',
};

function createRepositoryMock(rows: DynamicPost[]) {
  return {
    createVirtual: jest.fn<() => Promise<DynamicPost>>().mockResolvedValue(rows[0] as DynamicPost),
    deleteByPostId: jest.fn<() => Promise<boolean>>().mockResolvedValue(true),
    findForAdmin: jest.fn<() => Promise<DynamicPost[]>>().mockResolvedValue(rows),
    updateAuditStatus: jest.fn<() => Promise<DynamicPost | null>>().mockResolvedValue({
      ...(rows[0] as DynamicPost),
      auditStatus: 'approved',
    }),
    updateRecommend: jest.fn<() => Promise<DynamicPost | null>>().mockResolvedValue({
      ...(rows[0] as DynamicPost),
      recommended: true,
    }),
  } as unknown as jest.Mocked<DynamicPostsRepository>;
}

describe('DynamicPostsService', () => {
  it('returns filtered overview with audit tabs', async () => {
    const repository = createRepositoryMock([basePost]);
    const service = new DynamicPostsService(repository);

    const result = await service.adminOverview({
      auditStatus: 'approved',
      dataType: 'live',
      dynamicType: 'video',
    });

    expect(repository.findForAdmin).toHaveBeenCalledWith({
      auditStatus: 'approved',
      dataType: 'live',
      dynamicType: 'video',
    });
    expect(result.posts[0]?.postId).toBe('dp_1001');
    expect(result.statusTabs[0]?.count).toBe(1);
  });

  it('creates virtual posts and updates audit and recommend state', async () => {
    const repository = createRepositoryMock([basePost]);
    const service = new DynamicPostsService(repository);

    await service.createVirtual({
      address: '昆明海边酒店',
      authorName: '刘女士',
      content: 'welcome',
      coverUrl: 'https://example.com/cover.jpg',
      dataType: 'live',
      dynamicType: 'video',
      latitude: 24.88554,
      longitude: 102.82147,
      mediaUrl: 'https://example.com/video.mp4',
      viewCount: 1,
    });
    await service.audit('dp_1001', { auditStatus: 'approved' });
    await service.toggleRecommend('dp_1001', { recommended: true });

    expect(repository.createVirtual).toHaveBeenCalledWith(
      expect.objectContaining({
        auditStatus: 'pending',
        dynamicType: 'video',
        virtual: true,
      }),
    );
    expect(repository.updateAuditStatus).toHaveBeenCalledWith('dp_1001', {
      auditStatus: 'approved',
      rejectReason: '',
    });
    expect(repository.updateRecommend).toHaveBeenCalledWith('dp_1001', true);
  });

  it('deletes posts by post id', async () => {
    const repository = createRepositoryMock([basePost]);
    const service = new DynamicPostsService(repository);

    const result = await service.delete('dp_1001');

    expect(repository.deleteByPostId).toHaveBeenCalledWith('dp_1001');
    expect(result).toEqual({ deleted: true });
  });
});
