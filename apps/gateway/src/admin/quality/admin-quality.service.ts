import { Injectable } from '@nestjs/common';

import { AdminDataService } from '../admin-data.service';

@Injectable()
export class AdminQualityService {
  constructor(private readonly data: AdminDataService) {}

  reviews(score?: string) {
    return this.data.reviews.filter((item) => !score || String(item.score) === score);
  }

  complaints(status?: string) {
    return this.data.complaints.filter((item) => !status || item.status === status);
  }
}
