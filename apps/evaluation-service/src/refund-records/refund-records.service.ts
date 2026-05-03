import { Injectable } from '@nestjs/common';

import { RefundRecordQueryDto } from './dto/refund-record-query.dto';
import { RefundRecord, RefundRecordStatus } from './refund-record.entity';
import { RefundRecordsRepository } from './refund-records.repository';

export type RefundRecordOverview = {
  records: RefundRecord[];
  statusTabs: Array<{
    status: '' | RefundRecordStatus;
    label: string;
    count: number;
  }>;
  summary: {
    totalAmount: number;
    processingAmount: number;
    successAmount: number;
    failedAmount: number;
  };
};

function statusTabs(rows: RefundRecord[]): RefundRecordOverview['statusTabs'] {
  return [
    { status: '', label: '全部', count: rows.length },
    {
      status: 'processing',
      label: '退款中',
      count: rows.filter((item) => item.refundStatus === 'processing').length,
    },
    {
      status: 'success',
      label: '退款成功',
      count: rows.filter((item) => item.refundStatus === 'success').length,
    },
    {
      status: 'failed',
      label: '退款失败',
      count: rows.filter((item) => item.refundStatus === 'failed').length,
    },
  ];
}

function summary(rows: RefundRecord[]): RefundRecordOverview['summary'] {
  return {
    totalAmount: rows.reduce((sum, item) => sum + item.refundAmount, 0),
    processingAmount: rows
      .filter((item) => item.refundStatus === 'processing')
      .reduce((sum, item) => sum + item.refundAmount, 0),
    successAmount: rows
      .filter((item) => item.refundStatus === 'success')
      .reduce((sum, item) => sum + item.refundAmount, 0),
    failedAmount: rows
      .filter((item) => item.refundStatus === 'failed')
      .reduce((sum, item) => sum + item.refundAmount, 0),
  };
}

@Injectable()
export class RefundRecordsService {
  constructor(private readonly repository: RefundRecordsRepository) {}

  async list(query: RefundRecordQueryDto): Promise<RefundRecordOverview> {
    const rows = await this.repository.findForAdmin({
      orderType: query.orderType,
      recordedFrom: query.recordedFrom,
      recordedTo: query.recordedTo,
      refundNo: query.refundNo,
      refundStatus: query.refundStatus,
      sourceOrderNo: query.sourceOrderNo,
      userKeyword: query.userKeyword,
    });
    return {
      records: rows,
      statusTabs: statusTabs(rows),
      summary: summary(rows),
    };
  }
}
