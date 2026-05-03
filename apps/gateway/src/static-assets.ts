import path from 'node:path';

import staticPlugin from '@fastify/static';
import type { FastifyInstance } from 'fastify';

export function resolveUploadRoot(): string {
  return process.env.UPLOAD_DIR
    ? path.resolve(process.env.UPLOAD_DIR)
    : path.resolve(process.cwd(), 'uploads');
}

export async function registerUploadStatic(adapter: FastifyInstance): Promise<void> {
  await adapter.register(staticPlugin, {
    root: resolveUploadRoot(),
    prefix: '/uploads/',
    decorateReply: false,
  });
}
