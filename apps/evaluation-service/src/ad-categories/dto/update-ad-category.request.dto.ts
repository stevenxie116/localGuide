import { PartialType } from '@nestjs/swagger';

import { CreateAdCategoryRequestDto } from './create-ad-category.request.dto';

export class UpdateAdCategoryRequestDto extends PartialType(CreateAdCategoryRequestDto) {}
