import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { ApiMessage } from './common/http/api-message.decorator';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @ApiMessage('API information retrieved.')
  getApiInfo() {
    return this.appService.getApiInfo();
  }

  @Get('health')
  @ApiMessage('API is healthy.')
  getHealth() {
    return this.appService.getHealth();
  }
}
