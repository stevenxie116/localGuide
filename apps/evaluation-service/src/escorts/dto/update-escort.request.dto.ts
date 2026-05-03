import { PartialType } from '@nestjs/swagger';

import { CreateEscortRequestDto } from './create-escort.request.dto';

export class UpdateEscortRequestDto extends PartialType(CreateEscortRequestDto) {}
