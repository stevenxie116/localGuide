import { Injectable, NotFoundException } from '@nestjs/common';

import { AdminDataService } from '../admin-data.service';

@Injectable()
export class AdminOrdersService {
  constructor(private readonly data: AdminDataService) {}

  list(query: {
    keyword?: string;
    status?: string;
    serviceType?: string;
    region?: string;
    createdFrom?: string;
    createdTo?: string;
    paymentNo?: string;
    paymentStatus?: string;
    userKeyword?: string;
    escortKeyword?: string;
  }) {
    const keyword = query.keyword?.trim().toLowerCase();
    const userKeyword = query.userKeyword?.trim().toLowerCase();
    const escortKeyword = query.escortKeyword?.trim().toLowerCase();
    return this.data.orders.filter((item) => {
      const matchKeyword =
        !keyword ||
        item.orderId.toLowerCase().includes(keyword) ||
        item.userName.toLowerCase().includes(keyword) ||
        item.userPhone.includes(keyword) ||
        item.escortName.toLowerCase().includes(keyword) ||
        item.escortPhone.includes(keyword);
      const matchStatus = !query.status || item.status === query.status;
      const matchServiceType = !query.serviceType || item.serviceType.includes(query.serviceType);
      const matchRegion = !query.region || item.region.includes(query.region);
      const matchCreatedFrom = !query.createdFrom || item.createdAt >= query.createdFrom;
      const matchCreatedTo = !query.createdTo || item.createdAt <= `${query.createdTo} 23:59:59`;
      const matchPaymentNo = !query.paymentNo || item.paymentNo.includes(query.paymentNo);
      const matchPaymentStatus = !query.paymentStatus || item.paymentStatus === query.paymentStatus;
      const matchUser =
        !userKeyword ||
        item.userName.toLowerCase().includes(userKeyword) ||
        item.userPhone.includes(userKeyword);
      const matchEscort =
        !escortKeyword ||
        item.escortName.toLowerCase().includes(escortKeyword) ||
        item.escortPhone.includes(escortKeyword);
      return (
        matchKeyword &&
        matchStatus &&
        matchServiceType &&
        matchRegion &&
        matchCreatedFrom &&
        matchCreatedTo &&
        matchPaymentNo &&
        matchPaymentStatus &&
        matchUser &&
        matchEscort
      );
    });
  }

  serviceOverview() {
    return this.data.serviceOrderOverview;
  }

  stats() {
    return this.data.orderStats;
  }

  detail(orderId: string) {
    const item = this.data.orders.find((entry) => entry.orderId === orderId);
    if (!item) throw new NotFoundException('Order not found');
    return item;
  }
}
