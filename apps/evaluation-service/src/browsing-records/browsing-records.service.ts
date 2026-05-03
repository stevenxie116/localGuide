import { Injectable, NotFoundException } from '@nestjs/common';

import { BrowsingRecord } from './browsing-record.entity';
import { BrowsingRecordsRepository } from './browsing-records.repository';
import { BrowsingRecordQueryDto } from './dto/browsing-record-query.dto';

@Injectable()
export class BrowsingRecordsService {
  constructor(private readonly repository: BrowsingRecordsRepository) {}

  async list(query: BrowsingRecordQueryDto): Promise<BrowsingRecord[]> {
    return this.repository.findForAdmin({
      userKeyword: query.userKeyword,
    });
  }

  async delete(browseRecordId: string): Promise<{ deleted: true }> {
    const deleted = await this.repository.deleteByBrowseRecordId(browseRecordId);
    if (!deleted) throw new NotFoundException('Browsing record not found');
    return { deleted: true };
  }
}
