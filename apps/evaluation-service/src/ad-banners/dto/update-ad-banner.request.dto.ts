import { PartialType } from '@nestjs/swagger';

import { CreateAdBannerRequestDto } from './create-ad-banner.request.dto';

export class UpdateAdBannerRequestDto extends PartialType(CreateAdBannerRequestDto) {}
