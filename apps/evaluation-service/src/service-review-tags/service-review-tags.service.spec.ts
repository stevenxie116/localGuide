import { describe, expect, it, jest } from '@jest/globals';

import type { ServiceReviewTag } from './service-review-tag.entity';
import type { ServiceReviewTagsRepository } from './service-review-tags.repository';
import { ServiceReviewTagsService } from './service-review-tags.service';

const baseTag: ServiceReviewTag = {
  tagId: '13',
  tagName: '很温柔',
  sort: 5,
  enabled: true,
  reviewType: 'user_to_escort',
  createdAt: '',
  updatedAt: '',
};

function createRepositoryMock(rows: ServiceReviewTag[]) {
  return {
    createTag: jest
      .fn<() => Promise<ServiceReviewTag>>()
      .mockResolvedValue(rows[0] as ServiceReviewTag),
    deleteByTagId: jest.fn<() => Promise<boolean>>().mockResolvedValue(true),
    findForAdmin: jest.fn<() => Promise<ServiceReviewTag[]>>().mockResolvedValue(rows),
    updateByTagId: jest.fn<() => Promise<ServiceReviewTag | null>>().mockResolvedValue({
      ...(rows[0] as ServiceReviewTag),
      enabled: false,
    }),
  } as unknown as jest.Mocked<ServiceReviewTagsRepository>;
}

describe('ServiceReviewTagsService', () => {
  it('returns tags from MongoDB repository data', async () => {
    const repository = createRepositoryMock([baseTag]);
    const service = new ServiceReviewTagsService(repository);

    const result = await service.adminList({ tagName: '温柔' });

    expect(repository.findForAdmin).toHaveBeenCalledWith({ tagName: '温柔' });
    expect(result.tags[0]?.tagName).toBe('很温柔');
  });

  it('creates tags with ordered metadata', async () => {
    const repository = createRepositoryMock([baseTag]);
    const service = new ServiceReviewTagsService(repository);

    await service.create({
      enabled: true,
      reviewType: 'user_to_escort',
      sort: 5,
      tagName: '很温柔',
    });

    expect(repository.createTag).toHaveBeenCalledWith(
      expect.objectContaining({
        enabled: true,
        reviewType: 'user_to_escort',
        sort: 5,
        tagName: '很温柔',
      }),
    );
  });

  it('updates and deletes tags by tag id', async () => {
    const repository = createRepositoryMock([baseTag]);
    const service = new ServiceReviewTagsService(repository);

    const updated = await service.update('13', { enabled: false });
    const deleted = await service.delete('13');

    expect(repository.updateByTagId).toHaveBeenCalledWith('13', { enabled: false });
    expect(repository.deleteByTagId).toHaveBeenCalledWith('13');
    expect(updated.enabled).toBe(false);
    expect(deleted).toEqual({ deleted: true });
  });
});
