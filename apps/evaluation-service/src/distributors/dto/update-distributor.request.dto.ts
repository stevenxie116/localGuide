import { PartialType } from '@nestjs/swagger';

import { CreateDistributorRequestDto } from './create-distributor.request.dto';

export class UpdateDistributorRequestDto extends PartialType(CreateDistributorRequestDto) {}
