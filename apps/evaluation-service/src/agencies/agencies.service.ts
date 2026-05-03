import { Injectable, NotFoundException } from '@nestjs/common';

import { AgenciesRepository } from './agencies.repository';
import { Agency } from './agency.entity';
import { AgencyQueryDto } from './dto/agency-query.dto';
import { CreateAgencyRequestDto } from './dto/create-agency.request.dto';
import { ToggleAgencyStatusRequestDto } from './dto/toggle-agency-status.request.dto';
import { UpdateAgencyRequestDto } from './dto/update-agency.request.dto';

function nowText(): string {
  return new Date().toISOString().slice(0, 19).replace('T', ' ');
}

function buildAgencyId(): string {
  return `ag_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

@Injectable()
export class AgenciesService {
  constructor(private readonly repository: AgenciesRepository) {}

  async list(query: AgencyQueryDto): Promise<Agency[]> {
    return this.repository.findForAdmin({
      city: query.city,
      cooperationFrom: query.cooperationFrom,
      cooperationTo: query.cooperationTo,
      disabled: query.disabled === undefined ? undefined : query.disabled === 'true',
      name: query.name,
      phone: query.phone,
    });
  }

  async detail(agencyId: string): Promise<Agency> {
    const agency = await this.repository.findByAgencyId(agencyId);
    if (!agency) throw new NotFoundException('Agency not found');
    return agency;
  }

  async create(input: CreateAgencyRequestDto): Promise<Agency> {
    const createdAt = nowText();
    return this.repository.createAgency({
      agencyId: buildAgencyId(),
      name: input.name,
      avatar: '',
      phone: input.phone,
      passwordHint: input.password ?? '',
      boundUser: {
        userId: input.boundUserId,
        nickname: input.boundUserId,
        avatar: '',
        gender: input.gender,
      },
      gender: input.gender,
      serviceProvince: input.province,
      serviceCity: input.city,
      idCardNo: input.idCardNo ?? '',
      commissionRate: input.commissionRate,
      pendingSettlementAmount: 0,
      totalOrderCount: 0,
      distributorCount: 0,
      userCount: 0,
      escortCount: 0,
      totalIncome: 0,
      totalWithdrawAmount: 0,
      disabled: false,
      cooperationStartedAt: createdAt,
      registeredAt: createdAt,
      latestLoginIp: '',
      latestLoginAt: '',
      subordinates: {
        distributors: [],
        escorts: [],
        merchants: [],
        users: [],
      },
      createdAt,
      updatedAt: createdAt,
    });
  }

  async update(agencyId: string, input: UpdateAgencyRequestDto): Promise<Agency> {
    const existing = await this.detail(agencyId);
    const updated = await this.repository.updateAgency(agencyId, {
      name: input.name ?? existing.name,
      phone: input.phone ?? existing.phone,
      gender: input.gender ?? existing.gender,
      serviceProvince: input.province ?? existing.serviceProvince,
      serviceCity: input.city ?? existing.serviceCity,
      idCardNo: input.idCardNo ?? existing.idCardNo,
      commissionRate: input.commissionRate ?? existing.commissionRate,
      passwordHint: input.password ?? existing.passwordHint,
      boundUser: input.boundUserId
        ? {
            ...existing.boundUser,
            userId: input.boundUserId,
            nickname: input.boundUserId,
          }
        : existing.boundUser,
    });
    if (!updated) throw new NotFoundException('Agency not found');
    return updated;
  }

  async toggleStatus(agencyId: string, input: ToggleAgencyStatusRequestDto): Promise<Agency> {
    const updated = await this.repository.updateDisabled(agencyId, input.disabled);
    if (!updated) throw new NotFoundException('Agency not found');
    return updated;
  }

  async delete(agencyId: string): Promise<{ deleted: true }> {
    const deleted = await this.repository.deleteByAgencyId(agencyId);
    if (!deleted) throw new NotFoundException('Agency not found');
    return { deleted: true };
  }
}
