import { describe, expect, it } from '@jest/globals';

import { AdminDataService } from '../admin-data.service';

import { AdminSystemService } from './admin-system.service';

describe('AdminSystemService', () => {
  it('returns system config overview with all configuration sections', () => {
    const service = new AdminSystemService(new AdminDataService());

    expect(service.configOverview()).toEqual(
      expect.objectContaining({
        baseParameters: expect.objectContaining({
          platformName: expect.any(String),
          customerServicePhone: expect.any(String),
          defaultCommissionRate: expect.any(Number),
          minimumWithdrawalAmount: expect.any(Number),
        }),
        cityAreas: expect.arrayContaining([
          expect.objectContaining({
            cityName: expect.any(String),
            enabled: expect.any(Boolean),
            areas: expect.any(Array),
            hotPlaceTags: expect.any(Array),
          }),
        ]),
        serviceCategories: expect.any(Array),
        skillTags: expect.any(Array),
        priceStrategies: expect.any(Array),
        agreementTemplates: expect.any(Array),
      }),
    );
  });
});
