import { BaseRepository } from '@helpplay/mongo';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model } from 'mongoose';

import { Escort } from './escort.entity';

export type EscortAdminQuery = {
  keyword?: string;
  reviewStatus?: string;
  receivingStatus?: string;
  category?: string;
  accountStatus?: string;
  level?: string;
  groupName?: string;
  city?: string;
  phone?: string;
  name?: string;
  agentName?: string;
  distributorName?: string;
};

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function keywordRegex(value: string): RegExp {
  return new RegExp(escapeRegex(value.trim()), 'i');
}

@Injectable()
export class EscortsRepository extends BaseRepository<Escort> {
  constructor(@InjectModel(Escort.name) model: Model<Escort>) {
    super(model);
  }

  async findForAdmin(query: EscortAdminQuery): Promise<Escort[]> {
    const filter: FilterQuery<Escort> = {};

    if (query.keyword?.trim()) {
      const kw = keywordRegex(query.keyword);
      filter.$or = [{ escortId: kw }, { nickname: kw }, { phone: kw }];
    }
    if (query.reviewStatus) filter.reviewStatus = query.reviewStatus;
    if (query.accountStatus) filter.accountStatus = query.accountStatus;
    if (query.level) filter.level = query.level;
    if (query.groupName) filter.groupName = keywordRegex(query.groupName);
    if (query.city?.trim()) filter.serviceCity = keywordRegex(query.city);
    if (query.phone?.trim()) filter.phone = keywordRegex(query.phone);
    if (query.name?.trim()) filter.nickname = keywordRegex(query.name);
    if (query.agentName?.trim()) filter.agencyName = keywordRegex(query.agentName);
    if (query.distributorName?.trim()) filter.distributorName = keywordRegex(query.distributorName);

    if (query.receivingStatus) {
      if (query.receivingStatus === 'open') {
        filter.receivingOpen = true;
      } else if (query.receivingStatus === 'closed') {
        filter.receivingOpen = false;
      }
    }

    return this.model.find(filter).sort({ sort: -1, createdAt: -1 }).lean<Escort[]>().exec();
  }

  async findByEscortId(escortId: string): Promise<Escort | null> {
    return this.model.findOne({ escortId }).lean<Escort | null>().exec();
  }

  async createEscort(escort: Escort): Promise<Escort> {
    return this.create(escort);
  }

  async updateEscort(escortId: string, patch: Partial<Escort>): Promise<Escort | null> {
    return this.updateOne(
      { escortId },
      {
        $set: {
          ...patch,
          updatedAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
        },
      },
    );
  }

  async updateAccountStatus(
    escortId: string,
    accountStatus: 'active' | 'disabled',
  ): Promise<Escort | null> {
    return this.updateOne(
      { escortId },
      {
        $set: {
          accountStatus,
          updatedAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
        },
      },
    );
  }

  async deleteByEscortId(escortId: string): Promise<boolean> {
    return this.deleteOne({ escortId });
  }
}
