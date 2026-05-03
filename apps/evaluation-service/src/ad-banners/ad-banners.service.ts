import { Injectable, NotFoundException } from '@nestjs/common';

import { AdBanner } from './ad-banner.entity';
import { AdBannersRepository } from './ad-banners.repository';
import { AdBannerQueryDto } from './dto/ad-banner-query.dto';
import { CreateAdBannerRequestDto } from './dto/create-ad-banner.request.dto';
import { UpdateAdBannerRequestDto } from './dto/update-ad-banner.request.dto';

export type AdBannerList = {
  banners: AdBanner[];
};

function nowText(): string {
  return new Date().toISOString().slice(0, 19).replace('T', ' ');
}

function buildBannerId(): string {
  return `bn_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

@Injectable()
export class AdBannersService {
  constructor(private readonly repository: AdBannersRepository) {}

  async adminList(query: AdBannerQueryDto): Promise<AdBannerList> {
    const banners = await this.repository.findForAdmin({
      title: query.title,
    });
    return { banners };
  }

  async create(input: CreateAdBannerRequestDto): Promise<AdBanner> {
    const createdAt = nowText();
    return this.repository.createBanner({
      bannerId: buildBannerId(),
      title: input.title,
      imageUrl: input.imageUrl,
      visible: input.visible,
      adType: input.adType,
      category: {
        categoryId: input.categoryId,
        categoryName: input.categoryName,
      },
      boundTopicName: input.boundTopicName,
      jumpUrl: input.jumpUrl,
      createdAt,
      updatedAt: createdAt,
    });
  }

  async update(bannerId: string, input: UpdateAdBannerRequestDto): Promise<AdBanner> {
    const payload: Partial<AdBanner> = {
      ...input,
      category:
        input.categoryId || input.categoryName
          ? {
              categoryId: input.categoryId ?? '',
              categoryName: input.categoryName ?? '',
            }
          : undefined,
    };
    const updated = await this.repository.updateByBannerId(bannerId, payload);
    if (!updated) throw new NotFoundException('Ad banner not found');
    return updated;
  }

  async delete(bannerId: string): Promise<{ deleted: true }> {
    const deleted = await this.repository.deleteByBannerId(bannerId);
    if (!deleted) throw new NotFoundException('Ad banner not found');
    return { deleted: true };
  }
}
