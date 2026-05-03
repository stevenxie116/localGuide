import { Injectable, NotFoundException } from '@nestjs/common';

import { CreateEscortRequestDto } from './dto/create-escort.request.dto';
import { EscortQueryDto } from './dto/escort-query.dto';
import { UpdateEscortRequestDto } from './dto/update-escort.request.dto';
import { Escort } from './escort.entity';
import { EscortsRepository } from './escorts.repository';

function nowText(): string {
  return new Date().toISOString().slice(0, 19).replace('T', ' ');
}

function buildEscortId(): string {
  return `e_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

type TalentCategory = {
  categoryId: string;
  name: string;
  admissionStandard: string;
  enabled: boolean;
};

type LevelConfig = {
  level: 'V1' | 'V2' | 'V3' | 'V4' | 'V5';
  levelName: string;
  levelIcon: string;
  femaleMinPerformance: number;
  femaleMinOrders: number;
  femaleMinServiceHours: number;
  maleMinPerformance: number;
  maleMinOrders: number;
  maleMinServiceHours: number;
  commissionRate: number;
  overtimeCommissionRate: number;
};

type OperationGroup = {
  groupId: string;
  title: string;
  content: string;
  coverImage: string;
  talentCount: number;
  talentPrice: number;
  maleTalentPrice: number;
  displayStatus: 'visible' | 'hidden';
  createdAt: string;
  updatedAt: string;
};

type EscortLocation = {
  escortId: string;
  nickname: string;
  city: string;
  longitude: number;
  latitude: number;
  workStatus: 'online' | 'offline';
  address: string;
  updatedAt: string;
};

type EscortOperationOverview = {
  levelConfigs: LevelConfig[];
  groups: OperationGroup[];
  locations: EscortLocation[];
};

const talentCategories: TalentCategory[] = [
  {
    categoryId: 'tc_city_walk',
    name: '城市漫游',
    admissionStandard: '熟悉本地路线、景点和基础服务礼仪。',
    enabled: true,
  },
  {
    categoryId: 'tc_business',
    name: '商务差旅',
    admissionStandard: '具备商务接待经验，能够协助行程安排和基础翻译。',
    enabled: true,
  },
  {
    categoryId: 'tc_food',
    name: '美食探店',
    admissionStandard: '熟悉本地餐饮场景，能提供餐厅预约和路线建议。',
    enabled: true,
  },
  {
    categoryId: 'tc_outdoor',
    name: '户外陪玩',
    admissionStandard: '具备户外活动经验，了解安全注意事项。',
    enabled: true,
  },
];

const levelConfigs: LevelConfig[] = [
  {
    level: 'V1',
    levelName: '新人达人',
    levelIcon: 'V1',
    femaleMinPerformance: 0,
    femaleMinOrders: 0,
    femaleMinServiceHours: 0,
    maleMinPerformance: 0,
    maleMinOrders: 0,
    maleMinServiceHours: 0,
    commissionRate: 0.18,
    overtimeCommissionRate: 0.12,
  },
  {
    level: 'V2',
    levelName: '进阶达人',
    levelIcon: 'V2',
    femaleMinPerformance: 5000,
    femaleMinOrders: 30,
    femaleMinServiceHours: 80,
    maleMinPerformance: 6000,
    maleMinOrders: 35,
    maleMinServiceHours: 90,
    commissionRate: 0.2,
    overtimeCommissionRate: 0.14,
  },
  {
    level: 'V3',
    levelName: '优选达人',
    levelIcon: 'V3',
    femaleMinPerformance: 12000,
    femaleMinOrders: 80,
    femaleMinServiceHours: 200,
    maleMinPerformance: 15000,
    maleMinOrders: 90,
    maleMinServiceHours: 220,
    commissionRate: 0.23,
    overtimeCommissionRate: 0.16,
  },
  {
    level: 'V4',
    levelName: '明星达人',
    levelIcon: 'V4',
    femaleMinPerformance: 30000,
    femaleMinOrders: 180,
    femaleMinServiceHours: 450,
    maleMinPerformance: 36000,
    maleMinOrders: 200,
    maleMinServiceHours: 520,
    commissionRate: 0.26,
    overtimeCommissionRate: 0.18,
  },
  {
    level: 'V5',
    levelName: '王牌达人',
    levelIcon: 'V5',
    femaleMinPerformance: 80000,
    femaleMinOrders: 420,
    femaleMinServiceHours: 1000,
    maleMinPerformance: 90000,
    maleMinOrders: 460,
    maleMinServiceHours: 1100,
    commissionRate: 0.3,
    overtimeCommissionRate: 0.22,
  },
];

const groups: OperationGroup[] = [
  {
    groupId: 'eg_recommended',
    title: '推荐达人',
    content: '适合首页推荐和新用户首单转化。',
    coverImage: '',
    talentCount: 0,
    talentPrice: 268,
    maleTalentPrice: 238,
    displayStatus: 'visible',
    createdAt: '2026-04-01 10:00:00',
    updatedAt: '2026-04-25 16:00:00',
  },
  {
    groupId: 'eg_business',
    title: '商务优选',
    content: '商务接待、差旅陪同、沟通能力突出的达人。',
    coverImage: '',
    talentCount: 0,
    talentPrice: 398,
    maleTalentPrice: 428,
    displayStatus: 'visible',
    createdAt: '2026-04-03 11:00:00',
    updatedAt: '2026-04-24 10:30:00',
  },
  {
    groupId: 'eg_night',
    title: '夜间服务',
    content: '夜间陪同服务，需通过安全培训。',
    coverImage: '',
    talentCount: 0,
    talentPrice: 328,
    maleTalentPrice: 358,
    displayStatus: 'hidden',
    createdAt: '2026-04-08 14:00:00',
    updatedAt: '2026-04-22 09:00:00',
  },
];

@Injectable()
export class EscortsService {
  constructor(private readonly repository: EscortsRepository) {}

  async list(query: EscortQueryDto): Promise<Escort[]> {
    return this.repository.findForAdmin({
      keyword: query.keyword,
      reviewStatus: query.reviewStatus,
      receivingStatus: query.receivingStatus,
      category: query.category,
      accountStatus: query.accountStatus,
      level: query.level,
      groupName: query.groupName,
      city: query.city,
      phone: query.phone,
      name: query.name,
      agentName: query.agentName,
      distributorName: query.distributorName,
    });
  }

  async detail(escortId: string): Promise<Escort> {
    const escort = await this.repository.findByEscortId(escortId);
    if (!escort) throw new NotFoundException('Escort not found');
    return escort;
  }

  async categories(): Promise<TalentCategory[]> {
    return talentCategories;
  }

  async operationOverview(): Promise<EscortOperationOverview> {
    const escorts = await this.repository.findForAdmin({});
    return {
      levelConfigs,
      groups: groups.map((group) => ({
        ...group,
        talentCount: escorts.filter((escort) => escort.groupName === group.title).length,
      })),
      locations: escorts.map((escort, index) => ({
        escortId: escort.escortId,
        nickname: escort.nickname,
        city: escort.serviceCity,
        longitude: 113 + (index % 8) * 1.8,
        latitude: 22 + (index % 6) * 1.4,
        workStatus: escort.onlineStatus,
        address: escort.serviceCity || escort.serviceProvince || '',
        updatedAt: escort.updatedAt,
      })),
    };
  }

  async create(input: CreateEscortRequestDto): Promise<Escort> {
    const now = nowText();
    return this.repository.createEscort({
      escortId: buildEscortId(),
      boundUser: {
        userId: input.boundUserId,
        nickname: input.nickname ?? input.boundUserId,
        avatar: input.avatar ?? '',
        gender: input.gender,
      },
      avatar: input.avatar ?? '',
      nickname: input.nickname ?? '',
      passwordHint: input.password ?? '',
      level: input.level ?? 'V1',
      groupName: input.groupName ?? '',
      serviceCity: input.city,
      serviceProvince: input.province ?? '',
      phone: input.phone,
      gender: input.gender,
      lifePhotos: input.lifePhotos ?? [],
      coverVideoUrl: input.coverVideoUrl ?? '',
      talentVideos: input.talentVideos ?? [],
      realName: input.realName ?? '',
      idCardNo: input.idCardNo ?? '',
      idCardPortraitImage: input.idCardPortraitImage ?? '',
      idCardEmblemImage: input.idCardEmblemImage ?? '',
      birthDate: input.birthDate ?? '',
      height: input.height ?? 0,
      weight: input.weight ?? 0,
      tags: input.tags ?? [],
      education: input.education ?? '',
      qualificationCertificate: input.qualificationCertificate ?? '',
      receivingOpen: input.receivingOpen ?? true,
      workStartTime: input.workStartTime ?? '09:00',
      workEndTime: input.workEndTime ?? '18:00',
      boundServiceIds: input.boundServiceIds ?? [],
      sort: input.sort ?? 0,
      virtualOrderCount: input.virtualOrderCount ?? 0,
      wechatId: input.wechatId ?? '',
      wechatUnlockPrice: input.wechatUnlockPrice ?? 0,
      agencyId: input.agencyId ?? '',
      agencyName: '',
      distributorId: input.distributorId ?? '',
      distributorName: '',
      reviewStatus: 'pending',
      accountStatus: 'active',
      onlineStatus: 'offline',
      recommended: false,
      rating: 0,
      commissionBalance: 0,
      totalOrderCount: 0,
      totalIncome: 0,
      createdAt: now,
      updatedAt: now,
    } as Escort);
  }

  async update(escortId: string, input: UpdateEscortRequestDto): Promise<Escort> {
    const existing = await this.detail(escortId);

    const patch: Partial<Escort> = {};
    const now = nowText();

    // 基础信息
    if (input.avatar !== undefined) patch.avatar = input.avatar;
    if (input.nickname !== undefined) patch.nickname = input.nickname;
    if (input.password !== undefined) patch.passwordHint = input.password;
    if (input.level !== undefined) patch.level = input.level;
    if (input.groupName !== undefined) patch.groupName = input.groupName;
    if (input.city !== undefined) patch.serviceCity = input.city;
    if (input.province !== undefined) patch.serviceProvince = input.province;
    if (input.phone !== undefined) patch.phone = input.phone;
    if (input.gender !== undefined) patch.gender = input.gender;
    if (input.lifePhotos !== undefined) patch.lifePhotos = input.lifePhotos;
    if (input.coverVideoUrl !== undefined) patch.coverVideoUrl = input.coverVideoUrl;
    if (input.talentVideos !== undefined) patch.talentVideos = input.talentVideos;

    // 绑定用户更新
    if (input.boundUserId !== undefined) {
      patch.boundUser = {
        userId: input.boundUserId,
        nickname: input.nickname ?? existing.boundUser.nickname,
        avatar: input.avatar ?? existing.boundUser.avatar,
        gender: input.gender ?? existing.boundUser.gender,
      };
    }

    // 认证信息
    if (input.realName !== undefined) patch.realName = input.realName;
    if (input.idCardNo !== undefined) patch.idCardNo = input.idCardNo;
    if (input.idCardPortraitImage !== undefined)
      patch.idCardPortraitImage = input.idCardPortraitImage;
    if (input.idCardEmblemImage !== undefined) patch.idCardEmblemImage = input.idCardEmblemImage;
    if (input.birthDate !== undefined) patch.birthDate = input.birthDate;
    if (input.height !== undefined) patch.height = input.height;
    if (input.weight !== undefined) patch.weight = input.weight;
    if (input.tags !== undefined) patch.tags = input.tags;
    if (input.education !== undefined) patch.education = input.education;
    if (input.qualificationCertificate !== undefined)
      patch.qualificationCertificate = input.qualificationCertificate;

    // 服务信息
    if (input.receivingOpen !== undefined) patch.receivingOpen = input.receivingOpen;
    if (input.workStartTime !== undefined) patch.workStartTime = input.workStartTime;
    if (input.workEndTime !== undefined) patch.workEndTime = input.workEndTime;
    if (input.boundServiceIds !== undefined) patch.boundServiceIds = input.boundServiceIds;

    // 高级设置
    if (input.sort !== undefined) patch.sort = input.sort;
    if (input.virtualOrderCount !== undefined) patch.virtualOrderCount = input.virtualOrderCount;
    if (input.wechatId !== undefined) patch.wechatId = input.wechatId;
    if (input.wechatUnlockPrice !== undefined) patch.wechatUnlockPrice = input.wechatUnlockPrice;
    if (input.agencyId !== undefined) patch.agencyId = input.agencyId;
    if (input.distributorId !== undefined) patch.distributorId = input.distributorId;

    patch.updatedAt = now;

    const updated = await this.repository.updateEscort(escortId, patch);
    if (!updated) throw new NotFoundException('Escort not found');
    return updated;
  }

  async bindServices(escortId: string, serviceIds: string[]): Promise<Escort> {
    const updated = await this.repository.updateEscort(escortId, {
      boundServiceIds: serviceIds,
    } as Partial<Escort>);
    if (!updated) throw new NotFoundException('Escort not found');
    return updated;
  }

  async toggleAccountStatus(
    escortId: string,
    accountStatus: 'active' | 'disabled',
  ): Promise<Escort> {
    const updated = await this.repository.updateAccountStatus(escortId, accountStatus);
    if (!updated) throw new NotFoundException('Escort not found');
    return updated;
  }

  async delete(escortId: string): Promise<{ deleted: true }> {
    const deleted = await this.repository.deleteByEscortId(escortId);
    if (!deleted) throw new NotFoundException('Escort not found');
    return { deleted: true };
  }
}
