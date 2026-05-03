import { describe, expect, it } from '@jest/globals';

import { AdminDataService } from '../admin-data.service';

import { AdminSupportService } from './admin-support.service';

describe('AdminSupportService', () => {
  it('returns support overview with ticket, IM, FAQ, performance, and session sections', () => {
    const service = new AdminSupportService(new AdminDataService());

    expect(service.overview()).toEqual(
      expect.objectContaining({
        tickets: expect.arrayContaining([
          expect.objectContaining({
            ticketId: expect.any(String),
            category: expect.any(String),
            priority: expect.any(String),
            status: expect.any(String),
            assignee: expect.any(String),
          }),
        ]),
        onlineChats: expect.any(Array),
        faqs: expect.any(Array),
        performance: expect.any(Array),
        sessions: expect.any(Array),
      }),
    );
  });
});
