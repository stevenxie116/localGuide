import { Injectable } from '@nestjs/common';

import { AdminDataService } from '../admin-data.service';

@Injectable()
export class AdminAnalyticsService {
  constructor(private readonly data: AdminDataService) {}

  overview() {
    return this.data.analyticsOverview;
  }
}
