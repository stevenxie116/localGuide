import { Injectable, NestMiddleware } from '@nestjs/common';
import { nanoid } from 'nanoid';

import { requestContextStorage } from './request-context';

const TRACE_HEADER = 'x-request-id';

@Injectable()
export class TraceIdMiddleware implements NestMiddleware {
  use(
    req: Record<string, unknown> & { headers: Record<string, unknown> },
    res: { setHeader?: (name: string, value: string) => void },
    next: () => void,
  ): void {
    const existing = req.headers?.[TRACE_HEADER];
    const requestId = typeof existing === 'string' && existing.length > 0 ? existing : nanoid(16);
    req.headers[TRACE_HEADER] = requestId;
    res?.setHeader?.(TRACE_HEADER, requestId);
    const userId = req.headers?.['x-user-id'];
    const userRole = req.headers?.['x-user-role'];
    requestContextStorage.run(
      {
        requestId,
        userId: typeof userId === 'string' ? userId : undefined,
        userRole: typeof userRole === 'string' ? userRole : undefined,
      },
      () => next(),
    );
  }
}
