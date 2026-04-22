import { HttpException } from '@nestjs/common';

import { ErrorDef } from './codes';

export class BusinessException extends HttpException {
  readonly errorCode: string;
  readonly details?: Record<string, unknown>;

  constructor(def: ErrorDef, details?: Record<string, unknown>, messageOverride?: string) {
    super({ errorCode: def.code, message: messageOverride ?? def.message, details }, def.http);
    this.errorCode = def.code;
    this.details = details;
  }
}
