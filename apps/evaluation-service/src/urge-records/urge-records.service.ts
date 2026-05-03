import { Injectable } from '@nestjs/common';

import { UrgeRecordQueryDto } from './dto/urge-record-query.dto';
import { UrgeRecord } from './urge-record.entity';
import { UrgeRecordsRepository } from './urge-records.repository';

@Injectable()
export class UrgeRecordsService {
  constructor(private readonly repository: UrgeRecordsRepository) {}

  async list(query: UrgeRecordQueryDto): Promise<UrgeRecord[]> {
    return this.repository.findForAdmin({
      orderNo: query.orderNo,
    });
  }
}
