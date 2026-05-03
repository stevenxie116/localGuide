import { Injectable } from '@nestjs/common';

import { RechargeRecordQueryDto } from './dto/recharge-record-query.dto';
import { RechargeRecord } from './recharge-record.entity';
import { RechargeRecordsRepository } from './recharge-records.repository';

@Injectable()
export class RechargeRecordsService {
  constructor(private readonly repository: RechargeRecordsRepository) {}

  async list(query: RechargeRecordQueryDto): Promise<RechargeRecord[]> {
    return this.repository.findForAdmin({
      paymentMethod: query.paymentMethod,
      paymentStatus: query.paymentStatus,
      rechargeNo: query.rechargeNo,
      submittedFrom: query.submittedFrom,
      submittedTo: query.submittedTo,
      userKeyword: query.userKeyword,
    });
  }
}
