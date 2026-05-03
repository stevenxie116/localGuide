import { describe, expect, it } from '@jest/globals';

import { AdminDataService } from '../admin-data.service';

import { AdminDashboardService } from './admin-dashboard.service';

describe('AdminDashboardService', () => {
  it('returns dashboard overview with stable keys', () => {
    const service = new AdminDashboardService(new AdminDataService());

    expect(service.getOverview()).toEqual(
      expect.objectContaining({
        totalUsers: expect.any(Number),
        totalEscorts: expect.any(Number),
        totalOrders: expect.any(Number),
        pendingEscortReviews: expect.any(Number),
        pendingComplaints: expect.any(Number),
      }),
    );
  });

  it('returns business overview for dashboard business analytics', () => {
    const service = new AdminDashboardService(new AdminDataService());

    expect(service.getBusinessOverview()).toEqual(
      expect.objectContaining({
        metrics: expect.arrayContaining([
          expect.objectContaining({
            label: expect.any(String),
            value: expect.any(Number),
            todayIncrease: expect.any(Number),
          }),
        ]),
        comprehensiveTrend: expect.any(Array),
        salesTrend: expect.any(Array),
        serviceStats: expect.any(Array),
        cityDistribution: expect.any(Array),
        orderStats: expect.any(Array),
      }),
    );
  });
});
