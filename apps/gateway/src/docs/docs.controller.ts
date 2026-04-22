import { Controller, Get, Redirect } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';

@ApiExcludeController()
@Controller()
export class DocsController {
  @Get('docs')
  @Redirect('/api-docs', 302)
  docs(): void {
    // redirect to gateway's own swagger; Plan D 接入多服务聚合
  }
}
