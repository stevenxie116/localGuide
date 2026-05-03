import { Injectable } from '@nestjs/common';

import { ItineraryRecordQueryDto } from './dto/itinerary-record-query.dto';
import { ItineraryRecord } from './itinerary-record.entity';
import { ItineraryRecordsRepository } from './itinerary-records.repository';

@Injectable()
export class ItineraryRecordsService {
  constructor(private readonly repository: ItineraryRecordsRepository) {}

  async list(query: ItineraryRecordQueryDto): Promise<ItineraryRecord[]> {
    return this.repository.findForAdmin({
      escortKeyword: query.escortKeyword,
      orderNo: query.orderNo,
    });
  }
}
