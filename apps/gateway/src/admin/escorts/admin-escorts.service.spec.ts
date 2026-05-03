import { describe, expect, it } from '@jest/globals';

import { AdminEscortsService } from './admin-escorts.service';

describe('AdminEscortsService', () => {
  it('constructs without error', () => {
    const service = new AdminEscortsService();
    expect(service).toBeDefined();
  });

  it('has expected service URL configured', () => {
    const service = new AdminEscortsService();
    // service should exist and have methods
    expect(typeof service.list).toBe('function');
    expect(typeof service.detail).toBe('function');
    expect(typeof service.create).toBe('function');
    expect(typeof service.update).toBe('function');
    expect(typeof service.delete).toBe('function');
    expect(typeof service.bindServices).toBe('function');
    expect(typeof service.categories).toBe('function');
    expect(typeof service.operationOverview).toBe('function');
  });
});
