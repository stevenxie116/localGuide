import { BaseRepository } from '@helpplay/mongo';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, UpdateQuery } from 'mongoose';

import { AdBanner } from './ad-banner.entity';

export type AdBannerAdminQuery = {
  title?: string;
};

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

@Injectable()
export class AdBannersRepository extends BaseRepository<AdBanner> {
  constructor(@InjectModel(AdBanner.name) model: Model<AdBanner>) {
    super(model);
  }

  async findForAdmin(query: AdBannerAdminQuery): Promise<AdBanner[]> {
    const filter: FilterQuery<AdBanner> = {};
    if (query.title?.trim()) {
      filter.title = new RegExp(escapeRegex(query.title.trim()), 'i');
    }
    const rows = await this.model.find(filter).sort({ createdAt: -1, bannerId: -1 }).lean().exec();
    return rows as AdBanner[];
  }

  async createBanner(banner: AdBanner): Promise<AdBanner> {
    return this.create(banner);
  }

  async updateByBannerId(bannerId: string, update: Partial<AdBanner>): Promise<AdBanner | null> {
    const payload: UpdateQuery<AdBanner> = {
      $set: {
        ...update,
        updatedAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
      },
    };
    return this.updateOne({ bannerId }, payload);
  }

  async deleteByBannerId(bannerId: string): Promise<boolean> {
    return this.deleteOne({ bannerId });
  }
}
