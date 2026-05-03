import { Injectable } from '@nestjs/common';

import { RewardRecordQueryDto } from './dto/reward-record-query.dto';
import { RewardRecord } from './reward-record.entity';
import { RewardRecordsRepository } from './reward-records.repository';

@Injectable()
export class RewardRecordsService {
  constructor(private readonly repository: RewardRecordsRepository) {}

  async list(query: RewardRecordQueryDto): Promise<RewardRecord[]> {
    return this.repository.findForAdmin({
      escortKeyword: query.escortKeyword,
      rewardedFrom: query.rewardedFrom,
      rewardedTo: query.rewardedTo,
      sourceOrderNo: query.sourceOrderNo,
      userKeyword: query.userKeyword,
    });
  }
}
