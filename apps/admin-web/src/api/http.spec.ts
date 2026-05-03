import { describe, expect, it } from 'vitest';

import { getBackendErrorMessage } from './http';

describe('getBackendErrorMessage', () => {
  it('uses backend response.data.message when it is a string', () => {
    const error = {
      response: {
        data: {
          message: '手机号已存在',
        },
      },
    };

    expect(getBackendErrorMessage(error, '创建失败')).toBe('手机号已存在');
  });

  it('joins backend response.data.message when it is an array', () => {
    const error = {
      response: {
        data: {
          message: ['手机号不能为空', '昵称不能为空'],
        },
      },
    };

    expect(getBackendErrorMessage(error, '创建失败')).toBe('手机号不能为空；昵称不能为空');
  });

  it('falls back when backend message is absent', () => {
    expect(getBackendErrorMessage(new Error('Network Error'), '创建失败')).toBe('创建失败');
  });
});
