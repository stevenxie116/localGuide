import { describe, expect, it, jest } from '@jest/globals';

import type { TaskListing } from './task-listing.entity';
import type { TaskListingsRepository } from './task-listings.repository';
import { TaskListingsService } from './task-listings.service';

const firstTask: TaskListing = {
  taskId: 'tsk_1001',
  publisher: {
    userId: 'u_1001',
    nickname: 'Ryan',
    avatar: '',
    gender: 'male',
    phone: '13178118282',
  },
  taskType: 'grab',
  title: '123',
  content: '12',
  appointmentAt: '2026-03-31 16:30:00',
  contactPhone: '13178118282',
  location: '昆明呈贡吾悦广场',
  photos: ['https://example.com/task-1.jpg'],
  price: 10000,
  assignedEscort: {
    escortId: 'e_1001',
    nickname: 'Ryan',
    avatar: '',
    gender: 'male',
  },
  status: 'paid',
  createdAt: '2026-03-31 16:00:00',
  updatedAt: '2026-03-31 16:00:00',
};

const secondTask: TaskListing = {
  ...firstTask,
  taskId: 'tsk_1002',
  taskType: 'bid',
  title: '七彩云南万圣节',
  content: '需要达人画好妆容到七彩云南',
  appointmentAt: '2025-10-14 19:00:00',
  contactPhone: '19912906356',
  location: '云南省昆明市呈贡区春融街',
  photos: ['https://example.com/task-2.jpg'],
  assignedEscort: undefined,
  status: 'bidding',
  createdAt: '2025-10-14 14:00:00',
  updatedAt: '2025-10-14 14:00:00',
};

function createRepositoryMock(rows: TaskListing[]) {
  return {
    findForAdmin: jest.fn<() => Promise<TaskListing[]>>().mockResolvedValue(rows),
  } as unknown as jest.Mocked<TaskListingsRepository>;
}

describe('TaskListingsService', () => {
  it('returns tasks filtered by title, user, date range and task type', async () => {
    const repository = createRepositoryMock([firstTask, secondTask]);
    const service = new TaskListingsService(repository);

    const result = await service.list({
      publishedFrom: '2026-03-31 00:00:00',
      publishedTo: '2026-03-31 23:59:59',
      taskType: 'grab',
      title: '123',
      userKeyword: 'Ryan',
    });

    expect(repository.findForAdmin).toHaveBeenCalledWith({
      publishedFrom: '2026-03-31 00:00:00',
      publishedTo: '2026-03-31 23:59:59',
      taskType: 'grab',
      title: '123',
      userKeyword: 'Ryan',
    });
    expect(result[0]?.taskId).toBe('tsk_1001');
  });
});
