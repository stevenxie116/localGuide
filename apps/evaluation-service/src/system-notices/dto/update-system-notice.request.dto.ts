import { PartialType } from '@nestjs/swagger';

import { CreateSystemNoticeRequestDto } from './create-system-notice.request.dto';

export class UpdateSystemNoticeRequestDto extends PartialType(CreateSystemNoticeRequestDto) {}
