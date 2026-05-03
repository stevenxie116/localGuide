import { Injectable } from '@nestjs/common';

import { AdminDataService } from '../admin-data.service';

@Injectable()
export class AdminSupportService {
  constructor(private readonly data: AdminDataService) {}

  overview() {
    return this.data.supportOverview;
  }
}
