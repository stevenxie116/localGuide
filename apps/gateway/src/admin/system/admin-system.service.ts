import { Injectable } from '@nestjs/common';

import { AdminDataService } from '../admin-data.service';

@Injectable()
export class AdminSystemService {
  constructor(private readonly data: AdminDataService) {}

  configOverview() {
    return this.data.systemConfigOverview;
  }

  serviceConfigs() {
    return this.data.serviceConfigs;
  }

  dictionaries() {
    return this.data.dictionaryItems;
  }

  messageTemplates() {
    return this.data.messageTemplates;
  }

  adminAccounts() {
    return this.data.adminAccounts;
  }
}
