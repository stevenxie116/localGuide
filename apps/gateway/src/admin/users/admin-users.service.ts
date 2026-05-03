import { Injectable, NotFoundException } from '@nestjs/common';

import { AdminDataService } from '../admin-data.service';
import type {
  CreateMemberLevelPayload,
  CreateRechargePackagePayload,
  MemberLevelItem,
  RechargePackageItem,
  UpdateMemberLevelPayload,
  UpdateRechargePackagePayload,
} from '../admin.types';

@Injectable()
export class AdminUsersService {
  constructor(private readonly data: AdminDataService) {}

  list(query: {
    keyword?: string;
    status?: string;
    registeredFrom?: string;
    registeredTo?: string;
    minOrderCount?: string;
    region?: string;
    agentName?: string;
    distributorName?: string;
    tag?: string;
    registerSource?: string;
  }) {
    const keyword = query.keyword?.trim().toLowerCase();
    const minOrderCount = query.minOrderCount ? Number(query.minOrderCount) : undefined;
    return this.data.users.filter((item) => {
      const matchKeyword =
        !keyword ||
        item.userId.toLowerCase().includes(keyword) ||
        item.nickname.toLowerCase().includes(keyword) ||
        item.phone.includes(keyword) ||
        item.region.toLowerCase().includes(keyword);
      const matchStatus = !query.status || item.status === query.status;
      const matchRegion = !query.region || item.region.includes(query.region);
      const matchAgent = !query.agentName || item.agentName?.includes(query.agentName);
      const matchDistributor =
        !query.distributorName || item.distributorName?.includes(query.distributorName);
      const matchTag = !query.tag || item.tags.includes(query.tag);
      const matchSource = !query.registerSource || item.registerSource === query.registerSource;
      const matchOrderCount = minOrderCount === undefined || item.orderCount >= minOrderCount;
      const matchRegisteredFrom =
        !query.registeredFrom || item.registeredAt >= query.registeredFrom;
      const matchRegisteredTo =
        !query.registeredTo || item.registeredAt <= `${query.registeredTo} 23:59:59`;
      return (
        matchKeyword &&
        matchStatus &&
        matchRegion &&
        matchAgent &&
        matchDistributor &&
        matchTag &&
        matchSource &&
        matchOrderCount &&
        matchRegisteredFrom &&
        matchRegisteredTo
      );
    });
  }

  detail(userId: string) {
    const item = this.data.users.find((entry) => entry.userId === userId);
    if (!item) throw new NotFoundException('User not found');
    return item;
  }

  operationOverview() {
    return this.data.userOperationOverview;
  }

  listRechargePackages(): RechargePackageItem[] {
    return [...this.data.userOperationOverview.rechargePackages].sort((left, right) => {
      if (left.sort !== right.sort) {
        return right.sort - left.sort;
      }
      return right.createdAt.localeCompare(left.createdAt);
    });
  }

  createRechargePackage(payload: CreateRechargePackagePayload): RechargePackageItem {
    const packageItem: RechargePackageItem = {
      packageId: `rp_${Date.now()}`,
      packageName: payload.packageName.trim(),
      amount: Number(payload.amount),
      giftAmount: Number(payload.giftAmount),
      sort: Number(payload.sort),
      status: payload.status,
      createdAt: this.formatTimestamp(new Date()),
    };
    this.data.userOperationOverview.rechargePackages.unshift(packageItem);
    return packageItem;
  }

  updateRechargePackage(
    packageId: string,
    payload: UpdateRechargePackagePayload,
  ): RechargePackageItem {
    const packageItem = this.findRechargePackage(packageId);

    if (payload.packageName !== undefined) {
      packageItem.packageName = payload.packageName.trim();
    }
    if (payload.amount !== undefined) {
      packageItem.amount = Number(payload.amount);
    }
    if (payload.giftAmount !== undefined) {
      packageItem.giftAmount = Number(payload.giftAmount);
    }
    if (payload.sort !== undefined) {
      packageItem.sort = Number(payload.sort);
    }
    if (payload.status !== undefined) {
      packageItem.status = payload.status;
    }

    return packageItem;
  }

  deleteRechargePackage(packageId: string) {
    const index = this.data.userOperationOverview.rechargePackages.findIndex(
      (item) => item.packageId === packageId,
    );
    if (index === -1) {
      throw new NotFoundException('Recharge package not found');
    }
    this.data.userOperationOverview.rechargePackages.splice(index, 1);
    return { deleted: true as const };
  }

  listMemberLevels(): MemberLevelItem[] {
    return this.data.userOperationOverview.memberLevels
      .map((item, index) => this.normalizeMemberLevel(item, index))
      .sort((left, right) => Number(left.level) - Number(right.level));
  }

  createMemberLevel(payload: CreateMemberLevelPayload): MemberLevelItem {
    const item: MemberLevelItem = {
      levelId: `ml_${Date.now()}`,
      level: Number(payload.level),
      levelName: payload.levelName.trim(),
      minimumRechargeAmount: Number(payload.minimumRechargeAmount),
      minimumConsumptionAmount: Number(payload.minimumConsumptionAmount),
      purchasePrice: Number(payload.purchasePrice),
      originalPrice: Number(payload.originalPrice),
      validDays: Number(payload.validDays),
      discountRatio: Number(payload.discountRatio),
      createdAt: this.formatTimestamp(new Date()),
    };
    this.data.userOperationOverview.memberLevels.push(item);
    return item;
  }

  updateMemberLevel(levelId: string, payload: UpdateMemberLevelPayload): MemberLevelItem {
    const item = this.findMemberLevel(levelId);

    if (payload.level !== undefined) {
      item.level = Number(payload.level);
    }
    if (payload.levelName !== undefined) {
      item.levelName = payload.levelName.trim();
    }
    if (payload.minimumRechargeAmount !== undefined) {
      item.minimumRechargeAmount = Number(payload.minimumRechargeAmount);
    }
    if (payload.minimumConsumptionAmount !== undefined) {
      item.minimumConsumptionAmount = Number(payload.minimumConsumptionAmount);
    }
    if (payload.purchasePrice !== undefined) {
      item.purchasePrice = Number(payload.purchasePrice);
    }
    if (payload.originalPrice !== undefined) {
      item.originalPrice = Number(payload.originalPrice);
    }
    if (payload.validDays !== undefined) {
      item.validDays = Number(payload.validDays);
    }
    if (payload.discountRatio !== undefined) {
      item.discountRatio = Number(payload.discountRatio);
    }

    return item;
  }

  deleteMemberLevel(levelId: string) {
    const index = this.data.userOperationOverview.memberLevels.findIndex(
      (item, currentIndex) => this.normalizeMemberLevel(item, currentIndex).levelId === levelId,
    );
    if (index === -1) {
      throw new NotFoundException('Member level not found');
    }
    this.data.userOperationOverview.memberLevels.splice(index, 1);
    return { deleted: true as const };
  }

  private findRechargePackage(packageId: string): RechargePackageItem {
    const packageItem = this.data.userOperationOverview.rechargePackages.find(
      (item) => item.packageId === packageId,
    );
    if (!packageItem) {
      throw new NotFoundException('Recharge package not found');
    }
    return packageItem;
  }

  private findMemberLevel(levelId: string): MemberLevelItem {
    const item = this.data.userOperationOverview.memberLevels.find(
      (entry, index) => this.normalizeMemberLevel(entry, index).levelId === levelId,
    );
    if (!item) {
      throw new NotFoundException('Member level not found');
    }
    return item;
  }

  private normalizeMemberLevel(item: MemberLevelItem, index: number): MemberLevelItem {
    if (!item.levelId) {
      item.levelId = `ml_seed_${index + 1}`;
    }
    if (typeof item.level === 'string') {
      const parsed = Number(item.level.replace(/\D/g, ''));
      item.level = Number.isNaN(parsed) ? index + 1 : parsed;
    }
    if (item.discountRatio === undefined && item.discountRate !== undefined) {
      item.discountRatio = Math.round(item.discountRate * 100);
    }
    return item;
  }

  private formatTimestamp(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  }
}
