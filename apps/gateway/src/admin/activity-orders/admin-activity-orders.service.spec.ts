import { describe, expect, it } from '@jest/globals';

import { AdminDataService } from '../admin-data.service';

import { AdminActivityOrdersService } from './admin-activity-orders.service';

describe('AdminActivityOrdersService', () => {
  it('returns activity order rows and status tabs', () => {
    const service = new AdminActivityOrdersService(new AdminDataService());

    expect(service.overview()).toEqual(
      expect.objectContaining({
        statusTabs: expect.arrayContaining([
          expect.objectContaining({ label: expect.any(String), status: expect.any(String) }),
        ]),
        orders: expect.arrayContaining([
          expect.objectContaining({
            orderNo: expect.any(String),
            activityTitle: expect.any(String),
            userName: expect.any(String),
            orderStatus: expect.any(String),
          }),
        ]),
      }),
    );
  });
});
