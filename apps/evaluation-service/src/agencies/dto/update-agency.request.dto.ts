import { PartialType } from '@nestjs/swagger';

import { CreateAgencyRequestDto } from './create-agency.request.dto';

export class UpdateAgencyRequestDto extends PartialType(CreateAgencyRequestDto) {}
