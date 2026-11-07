import { Controller, Get } from '@nestjs/common';
import { ApiNotFoundResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { SiteSettingsService } from './site-settings.service';
import { ApiMessage } from '../common/http/api-message.decorator';

@ApiTags('Site settings')
@Controller('site-settings')
export class SiteSettingsController {
  constructor(private readonly siteSettings: SiteSettingsService) {}

  @Get()
  @ApiMessage('Site settings retrieved.')
  @ApiOkResponse({ description: 'Public site settings with logo metadata.' })
  @ApiNotFoundResponse({ description: 'Site settings are not configured.' })
  find() {
    return this.siteSettings.find();
  }
}
