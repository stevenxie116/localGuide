// @vitest-environment node

import { describe, expect, it } from 'vitest';

import viteConfig from '../vite.config';

describe('admin web vite proxy', () => {
  it('proxies uploaded image URLs to the gateway during local debugging', () => {
    expect(viteConfig.server?.proxy).toEqual(
      expect.objectContaining({
        '/uploads': expect.objectContaining({
          target: 'http://119.45.33.12',
          changeOrigin: true,
        }),
      }),
    );
  });
});
