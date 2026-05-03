import { mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import createFastify from 'fastify';

import { registerUploadStatic } from './static-assets';

describe('registerUploadStatic', () => {
  let previousUploadDir: string | undefined;
  let uploadRoot: string;

  beforeEach(async () => {
    previousUploadDir = process.env.UPLOAD_DIR;
    uploadRoot = path.join(tmpdir(), `helpplay-upload-static-${Date.now()}-${Math.random()}`);
    process.env.UPLOAD_DIR = uploadRoot;
  });

  afterEach(async () => {
    if (previousUploadDir === undefined) {
      delete process.env.UPLOAD_DIR;
    } else {
      process.env.UPLOAD_DIR = previousUploadDir;
    }
    await rm(uploadRoot, { recursive: true, force: true });
  });

  it('serves files created after the gateway starts', async () => {
    const app = createFastify();
    await registerUploadStatic(app);
    await app.ready();

    const targetDir = path.join(uploadRoot, 'admin', 'images');
    await mkdir(targetDir, { recursive: true });
    await writeFile(path.join(targetDir, 'cover.png'), 'image-bytes');

    const response = await app.inject('/uploads/admin/images/cover.png');

    expect(response.statusCode).toBe(200);
    expect(response.body).toBe('image-bytes');
    await app.close();
  });
});
