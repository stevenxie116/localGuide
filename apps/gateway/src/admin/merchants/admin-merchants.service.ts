import { Injectable } from '@nestjs/common';

import { AdminDataService } from '../admin-data.service';

@Injectable()
export class AdminMerchantsService {
  constructor(private readonly data: AdminDataService) {}

  overview() {
    return this.data.merchantManagementOverview;
  }
}
