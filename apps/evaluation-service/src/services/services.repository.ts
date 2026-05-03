import { BaseRepository } from '@helpplay/mongo';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, UpdateQuery } from 'mongoose';

import { ServiceRecord } from './service.entity';

export type ServiceAdminQuery = {
  serviceName?: string;
  categoryId?: string;
  visible?: boolean;
};

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function nowText(): string {
  return new Date().toISOString().slice(0, 19).replace('T', ' ');
}

@Injectable()
export class ServicesRepository extends BaseRepository<ServiceRecord> {
  constructor(@InjectModel(ServiceRecord.name) model: Model<ServiceRecord>) {
    super(model);
  }

  async findForAdmin(query: ServiceAdminQuery): Promise<ServiceRecord[]> {
    const filter: FilterQuery<ServiceRecord> = {};
    if (query.serviceName?.trim()) {
      filter.serviceName = new RegExp(escapeRegex(query.serviceName.trim()), 'i');
    }
    if (query.categoryId?.trim()) {
      filter.categoryId = query.categoryId.trim();
    }
    if (typeof query.visible === 'boolean') {
      filter.visible = query.visible;
    }
    const rows = await this.model.find(filter).sort({ sort: -1, numericId: -1 }).lean().exec();
    return rows as ServiceRecord[];
  }

  async findByServiceId(serviceId: string): Promise<ServiceRecord | null> {
    const row = await this.model.findOne({ serviceId }).lean().exec();
    return row as ServiceRecord | null;
  }

  async createService(service: ServiceRecord): Promise<ServiceRecord> {
    return this.create(service);
  }

  async nextNumericId(): Promise<number> {
    const latest = await this.model.findOne({}).sort({ numericId: -1 }).lean().exec();
    return ((latest as ServiceRecord | null)?.numericId ?? 0) + 1;
  }

  async updateByServiceId(
    serviceId: string,
    update: Partial<ServiceRecord>,
  ): Promise<ServiceRecord | null> {
    const payload: UpdateQuery<ServiceRecord> = {
      $set: {
        ...update,
        updatedAt: nowText(),
      },
    };
    return this.updateOne({ serviceId }, payload);
  }

  async deleteByServiceId(serviceId: string): Promise<boolean> {
    return this.deleteOne({ serviceId });
  }
}
