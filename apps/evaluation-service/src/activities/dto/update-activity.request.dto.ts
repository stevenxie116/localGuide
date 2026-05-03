import { PartialType } from '@nestjs/swagger';

import { CreateActivityRequestDto } from './create-activity.request.dto';

export class UpdateActivityRequestDto extends PartialType(CreateActivityRequestDto) {}
