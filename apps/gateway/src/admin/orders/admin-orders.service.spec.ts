import { describe, expect, it } from '@jest/globals';

import { AdminDataService } from '../admin-data.service';

import { AdminOrdersService } from './admin-orders.service';

describe('AdminOrdersService', () => {
  it('returns service order overview with summary cards and status tabs', () => {
    const service = new AdminOrdersService(new AdminDataService());

    expect(service.serviceOverview()).toEqual(
      expect.objectContaining({
        summaryCards: expect.arrayContaining([
          expect.objectContaining({
            label: expect.any(String),
            value: expect.any(Number),
            description: expect.any(String),
          }),
        ]),
        statusTabs: expect.any(Array),
      }),
    );
  });
});
