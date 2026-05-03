import { BaseRepository } from '@helpplay/mongo';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model } from 'mongoose';

import { Distributor } from './distributor.entity';

export type DistributorAdminQuery = {
  keyword?: string;
  agencyKeyword?: string;
  city?: string;
  disabled?: boolean;
  cooperationFrom?: string;
  cooperationTo?: string;
};

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function keywordRegex(value: string): RegExp {
  return new RegExp(escapeRegex(value.trim()), 'i');
}

@Injectable()
export class DistributorsRepository extends BaseRepository<Distributor> {
  constructor(@InjectModel(Distributor.name) model: Model<Distributor>) {
    super(model);
  }

  async findForAdmin(query: DistributorAdminQuery): Promise<Distributor[]> {
    const filter: FilterQuery<Distributor> = {};
    const and: FilterQuery<Distributor>[] = [];

    if (query.disabled !== undefined) filter.disabled = query.disabled;
    if (query.city?.trim()) filter.city = keywordRegex(query.city);
    if (query.keyword?.trim()) {
      const regex = keywordRegex(query.keyword);
      and.push({
        $or: [
          { displayName: regex },
          { realName: regex },
          { phone: regex },
          { 'boundUser.nickname': regex },
        ],
      });
    }
    if (query.agencyKeyword?.trim()) {
      const regex = keywordRegex(query.agencyKeyword);
      and.push({ 'agency.name': regex });
    }
    if (query.cooperationFrom || query.cooperationTo) {
      filter.cooperationStartedAt = {};
      if (query.cooperationFrom) filter.cooperationStartedAt.$gte = query.cooperationFrom;
      if (query.cooperationTo) filter.cooperationStartedAt.$lte = query.cooperationTo;
    }
    if (and.length > 0) filter.$and = and;

    const rows = await this.model
      .find(filter)
      .sort({ cooperationStartedAt: -1 })
      .lean<Distributor[]>()
      .exec();
    return rows as Distributor[];
  }

  async findByDistributorId(distributorId: string): Promise<Distributor | null> {
    return this.model.findOne({ distributorId }).lean<Distributor | null>().exec();
  }

  async createDistributor(distributor: Distributor): Promise<Distributor> {
    return this.create(distributor);
  }

  async updateDistributor(
    distributorId: string,
    patch: Partial<Distributor>,
  ): Promise<Distributor | null> {
    return this.updateOne(
      { distributorId },
      {
        $set: {
          ...patch,
          updatedAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
        },
      },
    );
  }

  async updateDisabled(distributorId: string, disabled: boolean): Promise<Distributor | null> {
    return this.updateOne(
      { distributorId },
      {
        $set: {
          disabled,
          updatedAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
        },
      },
    );
  }

  async deleteByDistributorId(distributorId: string): Promise<boolean> {
    return this.deleteOne({ distributorId });
  }
}
