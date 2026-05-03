import { Injectable, NotFoundException } from '@nestjs/common';

import { Distributor } from './distributor.entity';
import { DistributorsRepository } from './distributors.repository';
import { CreateDistributorRequestDto } from './dto/create-distributor.request.dto';
import { DistributorQueryDto } from './dto/distributor-query.dto';
import { ToggleDistributorStatusRequestDto } from './dto/toggle-distributor-status.request.dto';
import { UpdateDistributorRequestDto } from './dto/update-distributor.request.dto';

function nowText(): string {
  return new Date().toISOString().slice(0, 19).replace('T', ' ');
}

function buildDistributorId(): string {
  return `ds_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

@Injectable()
export class DistributorsService {
  constructor(private readonly repository: DistributorsRepository) {}

  async list(query: DistributorQueryDto): Promise<Distributor[]> {
    return this.repository.findForAdmin({
      agencyKeyword: query.agencyKeyword,
      city: query.city,
      cooperationFrom: query.cooperationFrom,
      cooperationTo: query.cooperationTo,
      disabled: query.disabled === undefined ? undefined : query.disabled === 'true',
      keyword: query.keyword,
    });
  }

  async detail(distributorId: string): Promise<Distributor> {
    const distributor = await this.repository.findByDistributorId(distributorId);
    if (!distributor) throw new NotFoundException('Distributor not found');
    return distributor;
  }

  async create(input: CreateDistributorRequestDto): Promise<Distributor> {
    const createdAt = nowText();
    return this.repository.createDistributor({
      distributorId: buildDistributorId(),
      displayName: input.displayName,
      realName: input.realName,
      avatar: '',
      phone: input.phone,
      boundUser: {
        userId: input.boundUserId,
        nickname: input.boundUserId,
        avatar: '',
        gender: input.gender,
      },
      gender: input.gender,
      birthday: input.birthDate,
      idCardNo: input.idCardNo,
      city: input.boundCity,
      province: '',
      parentDistributor: input.parentDistributorId
        ? { distributorId: input.parentDistributorId, nickname: input.parentDistributorId }
        : undefined,
      agency: input.boundAgencyId
        ? { agencyId: input.boundAgencyId, name: input.boundAgencyId }
        : undefined,
      balance: 0,
      disabled: input.disabled,
      auditStatus: input.auditStatus,
      totalOrderCount: 0,
      userCount: 0,
      escortCount: 0,
      totalIncome: 0,
      totalWithdrawAmount: 0,
      cooperationStartedAt: createdAt,
      auditedAt: input.auditStatus === 'approved' ? createdAt : '',
      latestLoginIp: '',
      latestLoginAt: '',
      rewardSettings: {
        directUserRewardRate: input.directUserRewardRate,
        directEscortRewardRate: input.directEscortRewardRate,
        indirectUserRewardRate: input.indirectUserRewardRate,
        indirectEscortRewardRate: input.indirectEscortRewardRate,
        directGroupRewardRate: input.directGroupRewardRate,
        indirectGroupRewardRate: input.indirectGroupRewardRate,
      },
      subordinates: { escorts: [], users: [] },
      createdAt,
      updatedAt: createdAt,
    });
  }

  async update(distributorId: string, input: UpdateDistributorRequestDto): Promise<Distributor> {
    const existing = await this.detail(distributorId);
    const updated = await this.repository.updateDistributor(distributorId, {
      displayName: input.displayName ?? existing.displayName,
      realName: input.realName ?? existing.realName,
      phone: input.phone ?? existing.phone,
      gender: input.gender ?? existing.gender,
      birthday: input.birthDate ?? existing.birthday,
      idCardNo: input.idCardNo ?? existing.idCardNo,
      city: input.boundCity ?? existing.city,
      disabled: input.disabled ?? existing.disabled,
      auditStatus: input.auditStatus ?? existing.auditStatus,
      parentDistributor: input.parentDistributorId
        ? { distributorId: input.parentDistributorId, nickname: input.parentDistributorId }
        : existing.parentDistributor,
      agency: input.boundAgencyId
        ? { agencyId: input.boundAgencyId, name: input.boundAgencyId }
        : existing.agency,
      boundUser: input.boundUserId
        ? {
            ...existing.boundUser,
            userId: input.boundUserId,
            nickname: input.boundUserId,
          }
        : existing.boundUser,
      rewardSettings: {
        directUserRewardRate:
          input.directUserRewardRate ?? existing.rewardSettings.directUserRewardRate,
        directEscortRewardRate:
          input.directEscortRewardRate ?? existing.rewardSettings.directEscortRewardRate,
        indirectUserRewardRate:
          input.indirectUserRewardRate ?? existing.rewardSettings.indirectUserRewardRate,
        indirectEscortRewardRate:
          input.indirectEscortRewardRate ?? existing.rewardSettings.indirectEscortRewardRate,
        directGroupRewardRate:
          input.directGroupRewardRate ?? existing.rewardSettings.directGroupRewardRate,
        indirectGroupRewardRate:
          input.indirectGroupRewardRate ?? existing.rewardSettings.indirectGroupRewardRate,
      },
    });
    if (!updated) throw new NotFoundException('Distributor not found');
    return updated;
  }

  async toggleStatus(
    distributorId: string,
    input: ToggleDistributorStatusRequestDto,
  ): Promise<Distributor> {
    const updated = await this.repository.updateDisabled(distributorId, input.disabled);
    if (!updated) throw new NotFoundException('Distributor not found');
    return updated;
  }

  async delete(distributorId: string): Promise<{ deleted: true }> {
    const deleted = await this.repository.deleteByDistributorId(distributorId);
    if (!deleted) throw new NotFoundException('Distributor not found');
    return { deleted: true };
  }
}
