import { Injectable } from '@nestjs/common';

import { AdminDataService } from '../admin-data.service';

@Injectable()
export class AdminAuditService {
  constructor(private readonly data: AdminDataService) {}

  media(status?: string) {
    return this.data.mediaAudits.filter((item) => !status || item.status === status);
  }

  text(status?: string) {
    return this.data.textAudits.filter((item) => !status || item.status === status);
  }

  chat(status?: string) {
    return this.data.chatAlerts.filter((item) => !status || item.status === status);
  }

  reviews(status?: string) {
    return this.data.reviewAudits.filter((item) => !status || item.status === status);
  }

  reports(category?: string, status?: string) {
    return this.data.reportCases.filter((item) => {
      const matchCategory = !category || item.category === category;
      const matchStatus = !status || item.status === status;
      return matchCategory && matchStatus;
    });
  }

  rules() {
    return this.data.auditRules;
  }
}
