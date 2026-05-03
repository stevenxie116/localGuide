import { describe, expect, it } from '@jest/globals';
import { NotFoundException } from '@nestjs/common';

import { AdminDataService } from '../admin-data.service';

import { AdminUsersService } from './admin-users.service';

describe('AdminUsersService', () => {
  it('returns user operation management datasets', () => {
    const service = new AdminUsersService(new AdminDataService());

    expect(service.operationOverview()).toEqual(
      expect.objectContaining({
        rechargePackages: expect.arrayContaining([
          expect.objectContaining({
            packageName: expect.any(String),
            amount: expect.any(Number),
            giftAmount: expect.any(Number),
          }),
        ]),
        memberLevels: expect.any(Array),
        userTags: expect.any(Array),
        purchaseRecords: expect.any(Array),
        membershipRecords: expect.any(Array),
      }),
    );
  });

  it('creates, updates, and deletes recharge packages', () => {
    const service = new AdminUsersService(new AdminDataService());

    const created = service.createRechargePackage({
      packageName: '充值2000送300',
      amount: 2000,
      giftAmount: 300,
      sort: 9,
      status: 'enabled',
    });

    expect(created).toEqual(
      expect.objectContaining({
        packageName: '充值2000送300',
        amount: 2000,
        giftAmount: 300,
        sort: 9,
        status: 'enabled',
      }),
    );

    const updated = service.updateRechargePackage(created.packageId, {
      giftAmount: 500,
      status: 'disabled',
    });

    expect(updated).toEqual(
      expect.objectContaining({
        packageId: created.packageId,
        giftAmount: 500,
        status: 'disabled',
      }),
    );

    expect(service.deleteRechargePackage(created.packageId)).toEqual({ deleted: true });
    expect(
      service.listRechargePackages().find((item) => item.packageId === created.packageId),
    ).toBeUndefined();
  });

  it('throws when updating or deleting a missing recharge package', () => {
    const service = new AdminUsersService(new AdminDataService());

    expect(() =>
      service.updateRechargePackage('missing', {
        status: 'disabled',
      }),
    ).toThrow(NotFoundException);
    expect(() => service.deleteRechargePackage('missing')).toThrow(NotFoundException);
  });

  it('creates, updates, and deletes member levels', () => {
    const service = new AdminUsersService(new AdminDataService());

    const created = service.createMemberLevel({
      levelName: '钻石会员',
      level: 6,
      minimumRechargeAmount: 5000,
      minimumConsumptionAmount: 10000,
      purchasePrice: 599,
      originalPrice: 699,
      validDays: 365,
      discountRatio: 78,
    });

    expect(created).toEqual(
      expect.objectContaining({
        levelName: '钻石会员',
        level: 6,
        minimumRechargeAmount: 5000,
        minimumConsumptionAmount: 10000,
        purchasePrice: 599,
        originalPrice: 699,
        validDays: 365,
        discountRatio: 78,
      }),
    );

    const levelId = created.levelId as string;

    const updated = service.updateMemberLevel(levelId, {
      levelName: '黑钻会员',
      discountRatio: 75,
    });

    expect(updated).toEqual(
      expect.objectContaining({
        levelId,
        levelName: '黑钻会员',
        discountRatio: 75,
      }),
    );

    expect(service.deleteMemberLevel(levelId)).toEqual({ deleted: true });
    expect(service.listMemberLevels().find((item) => item.levelId === levelId)).toBeUndefined();
  });

  it('throws when updating or deleting a missing member level', () => {
    const service = new AdminUsersService(new AdminDataService());

    expect(() =>
      service.updateMemberLevel('missing', {
        levelName: 'missing',
      }),
    ).toThrow(NotFoundException);
    expect(() => service.deleteMemberLevel('missing')).toThrow(NotFoundException);
  });
});
