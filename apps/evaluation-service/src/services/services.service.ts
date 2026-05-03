import { Injectable, NotFoundException } from '@nestjs/common';

import { CreateServiceRequestDto } from './dto/create-service.request.dto';
import { ServiceQueryDto } from './dto/service-query.dto';
import { UpdateServiceRequestDto } from './dto/update-service.request.dto';
import { ServiceRecord } from './service.entity';
import { ServicesRepository } from './services.repository';

export type ServiceList = {
  services: ServiceRecord[];
};

function nowText(): string {
  return new Date().toISOString().slice(0, 19).replace('T', ' ');
}

function buildServiceId(): string {
  return `service_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function parseVisible(value: string | undefined): boolean | undefined {
  if (value === 'true') return true;
  if (value === 'false') return false;
  return undefined;
}

@Injectable()
export class ServicesService {
  constructor(private readonly repository: ServicesRepository) {}

  async adminList(query: ServiceQueryDto): Promise<ServiceList> {
    const services = await this.repository.findForAdmin({
      serviceName: query.serviceName,
      categoryId: query.categoryId,
      visible: parseVisible(query.visible),
    });
    return { services };
  }

  async detail(serviceId: string): Promise<ServiceRecord> {
    const service = await this.repository.findByServiceId(serviceId);
    if (!service) throw new NotFoundException('Service not found');
    return service;
  }

  async create(input: CreateServiceRequestDto): Promise<ServiceRecord> {
    const createdAt = nowText();
    return this.repository.createService({
      serviceId: buildServiceId(),
      numericId: await this.repository.nextNumericId(),
      serviceName: input.serviceName,
      subtitle: input.subtitle,
      categoryId: input.categoryId,
      categoryName: input.categoryName,
      coverImage: input.coverImage,
      carouselImages: input.carouselImages,
      videoCoverUrl: input.videoCoverUrl,
      videoUrl: input.videoUrl,
      serviceCities: input.serviceCities,
      serviceDurationMinutes: input.serviceDurationMinutes,
      escortMinPrice: input.escortMinPrice,
      escortMaxPrice: input.escortMaxPrice,
      price: input.price,
      originalPrice: input.originalPrice,
      visible: input.visible,
      serviceIntroduction: input.serviceIntroduction,
      orderNotice: input.orderNotice,
      forbiddenDescription: input.forbiddenDescription,
      minimumServiceMinutes: input.minimumServiceMinutes,
      virtualOrderCount: input.virtualOrderCount,
      minimumSelectableQuantity: input.minimumSelectableQuantity,
      minimumAddQuantity: input.minimumAddQuantity,
      forceUpdatePrice: input.forceUpdatePrice,
      forcedPrice: input.forcedPrice,
      memberOnly: input.memberOnly,
      carFeeMode: input.carFeeMode,
      timeDisplayFormat: input.timeDisplayFormat,
      sort: input.sort,
      createdAt,
      updatedAt: createdAt,
    });
  }

  async update(serviceId: string, input: UpdateServiceRequestDto): Promise<ServiceRecord> {
    const updated = await this.repository.updateByServiceId(serviceId, input);
    if (!updated) throw new NotFoundException('Service not found');
    return updated;
  }

  async delete(serviceId: string): Promise<{ deleted: true }> {
    const deleted = await this.repository.deleteByServiceId(serviceId);
    if (!deleted) throw new NotFoundException('Service not found');
    return { deleted: true };
  }
}
