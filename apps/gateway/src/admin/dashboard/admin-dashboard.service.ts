import { Injectable } from '@nestjs/common';

import { AdminDataService } from '../admin-data.service';
import type { BusinessDashboardOverview } from '../admin.types';

export type AdminDashboardOverview = {
  totalUsers: number;
  totalEscorts: number;
  totalOrders: number;
  pendingEscortReviews: number;
  pendingComplaints: number;
};

@Injectable()
export class AdminDashboardService {
  constructor(private readonly data: AdminDataService) {}

  getOverview(): AdminDashboardOverview {
    return {
      totalUsers: this.data.users.length,
      totalEscorts: this.data.escorts.length,
      totalOrders: this.data.orders.length,
      pendingEscortReviews: this.data.escorts.filter((item) => item.reviewStatus === 'pending')
        .length,
      pendingComplaints: this.data.complaints.filter((item) => item.status === 'pending').length,
    };
  }

  getBusinessOverview(): BusinessDashboardOverview {
    return this.data.businessDashboardOverview;
  }
}
