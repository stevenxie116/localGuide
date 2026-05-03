import { PartialType } from '@nestjs/swagger';

import { CreateServiceCategoryRequestDto } from './create-service-category.request.dto';

export class UpdateServiceCategoryRequestDto extends PartialType(CreateServiceCategoryRequestDto) {}
