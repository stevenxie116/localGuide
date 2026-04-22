import { Injectable, Logger } from '@nestjs/common';

export interface WechatSession {
  openId: string;
  unionId?: string;
  sessionKey?: string;
}

@Injectable()
export class WechatClient {
  private readonly logger = new Logger(WechatClient.name);

  async code2session(code: string): Promise<WechatSession> {
    if (!code || code.length < 4) {
      throw new Error('empty code');
    }
    if (process.env.WX_MOCK === 'true') {
      this.logger.warn(`[mock] code2session code=${code}`);
      return { openId: `mock_${code}`, sessionKey: 'mock_session_key' };
    }
    throw new Error('wechat_code2session_not_implemented');
  }
}
