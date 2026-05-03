import { Injectable } from '@nestjs/common';

import { AdminDataService } from '../admin-data.service';

@Injectable()
export class AdminMarketingService {
  constructor(private readonly data: AdminDataService) {}

  banners() {
    return this.data.marketingBanners;
  }

  activities() {
    return this.data.marketingActivities;
  }

  coupons() {
    return this.data.marketingCoupons;
  }

  pushes() {
    return this.data.marketingPushes;
  }

  referralRules() {
    return this.data.referralRules;
  }

  pointsRules() {
    return this.data.pointsRules;
  }

  pointsRewards() {
    return this.data.pointsRewards;
  }
}
