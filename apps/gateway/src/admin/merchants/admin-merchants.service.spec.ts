import { describe, expect, it } from '@jest/globals';

import { AdminDataService } from '../admin-data.service';

import { AdminMerchantsService } from './admin-merchants.service';

describe('AdminMerchantsService', () => {
  it('returns merchant management datasets', () => {
    const service = new AdminMerchantsService(new AdminDataService());

    expect(service.overview()).toEqual(
      expect.objectContaining({
        merchants: expect.arrayContaining([
          expect.objectContaining({
            shopName: expect.any(String),
            boundUser: expect.any(String),
            contactPhone: expect.any(String),
          }),
        ]),
        categories: expect.any(Array),
        groupDeals: expect.any(Array),
        orderReviews: expect.any(Array),
      }),
    );
  });
});
