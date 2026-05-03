import { BaseRepository } from '@helpplay/mongo';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model } from 'mongoose';

import { Agency } from './agency.entity';

export type AgencyAdminQuery = {
  city?: string;
  cooperationFrom?: string;
  cooperationTo?: string;
  disabled?: boolean;
  name?: string;
  phone?: string;
};

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function keywordRegex(value: string): RegExp {
  return new RegExp(escapeRegex(value.trim()), 'i');
}

@Injectable()
export class AgenciesRepository extends BaseRepository<Agency> {
  constructor(@InjectModel(Agency.name) model: Model<Agency>) {
    super(model);
  }

  async findForAdmin(query: AgencyAdminQuery): Promise<Agency[]> {
    const filter: FilterQuery<Agency> = {};
    const and: FilterQuery<Agency>[] = [];

    if (query.disabled !== undefined) filter.disabled = query.disabled;
    if (query.city?.trim()) filter.serviceCity = keywordRegex(query.city);
    if (query.name?.trim()) filter.name = keywordRegex(query.name);
    if (query.phone?.trim()) filter.phone = keywordRegex(query.phone);
    if (query.cooperationFrom || query.cooperationTo) {
      filter.cooperationStartedAt = {};
      if (query.cooperationFrom) filter.cooperationStartedAt.$gte = query.cooperationFrom;
      if (query.cooperationTo) filter.cooperationStartedAt.$lte = query.cooperationTo;
    }
    if (and.length > 0) filter.$and = and;

    const rows = await this.model
      .find(filter)
      .sort({ cooperationStartedAt: -1 })
      .lean<Agency[]>()
      .exec();
    return rows as Agency[];
  }

  async findByAgencyId(agencyId: string): Promise<Agency | null> {
    return this.model.findOne({ agencyId }).lean<Agency | null>().exec();
  }

  async createAgency(agency: Agency): Promise<Agency> {
    return this.create(agency);
  }

  async updateAgency(agencyId: string, patch: Partial<Agency>): Promise<Agency | null> {
    return this.updateOne(
      { agencyId },
      {
        $set: {
          ...patch,
          updatedAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
        },
      },
    );
  }

  async updateDisabled(agencyId: string, disabled: boolean): Promise<Agency | null> {
    return this.updateOne(
      { agencyId },
      {
        $set: {
          disabled,
          updatedAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
        },
      },
    );
  }

  async deleteByAgencyId(agencyId: string): Promise<boolean> {
    return this.deleteOne({ agencyId });
  }
}
