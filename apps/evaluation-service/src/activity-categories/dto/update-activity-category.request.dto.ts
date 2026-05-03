import { PartialType } from '@nestjs/swagger';

import { CreateActivityCategoryRequestDto } from './create-activity-category.request.dto';

export class UpdateActivityCategoryRequestDto extends PartialType(
  CreateActivityCategoryRequestDto,
) {}
