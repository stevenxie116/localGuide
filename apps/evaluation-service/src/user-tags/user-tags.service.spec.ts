import { describe, expect, it, jest } from '@jest/globals';

import type { UserTag } from './user-tag.entity';
import type { UserTagsRepository } from './user-tags.repository';
import { UserTagsService } from './user-tags.service';

const baseTag: UserTag = {
  tagId: 'ut_1',
  tagName: '高消费',
  description: '累计消费金额高',
  tagScore: 88,
  createdAt: '',
  updatedAt: '',
};

function createRepositoryMock(rows: UserTag[]) {
  return {
    createTag: jest.fn<() => Promise<UserTag>>().mockResolvedValue(rows[0] as UserTag),
    deleteByTagId: jest.fn<() => Promise<boolean>>().mockResolvedValue(true),
    findForAdmin: jest.fn<() => Promise<UserTag[]>>().mockResolvedValue(rows),
    updateByTagId: jest.fn<() => Promise<UserTag | null>>().mockResolvedValue({
      ...(rows[0] as UserTag),
      tagScore: 90,
    }),
  } as unknown as jest.Mocked<UserTagsRepository>;
}

describe('UserTagsService', () => {
  it('returns tags from MongoDB repository data', async () => {
    const repository = createRepositoryMock([baseTag]);
    const service = new UserTagsService(repository);

    const result = await service.adminList({ tagName: '高' });

    expect(repository.findForAdmin).toHaveBeenCalledWith({ tagName: '高' });
    expect(result.tags[0]?.tagName).toBe('高消费');
  });

  it('creates tags with score metadata', async () => {
    const repository = createRepositoryMock([baseTag]);
    const service = new UserTagsService(repository);

    await service.create({
      description: '需重点关注',
      tagName: '不良用户',
      tagScore: 5,
    });

    expect(repository.createTag).toHaveBeenCalledWith(
      expect.objectContaining({
        description: '需重点关注',
        tagName: '不良用户',
        tagScore: 5,
      }),
    );
  });

  it('updates and deletes tags by tag id', async () => {
    const repository = createRepositoryMock([baseTag]);
    const service = new UserTagsService(repository);

    const updated = await service.update('ut_1', { tagScore: 90 });
    const deleted = await service.delete('ut_1');

    expect(repository.updateByTagId).toHaveBeenCalledWith('ut_1', { tagScore: 90 });
    expect(repository.deleteByTagId).toHaveBeenCalledWith('ut_1');
    expect(updated.tagScore).toBe(90);
    expect(deleted).toEqual({ deleted: true });
  });
});
