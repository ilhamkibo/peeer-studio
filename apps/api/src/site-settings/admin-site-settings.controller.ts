import { Body, Controller, Patch, Put, UseGuards } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiBearerAuth,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ReplaceSiteSettingsDto } from './dto/replace-site-settings.dto';
import { UpdateSiteSettingsDto } from './dto/update-site-settings.dto';
import { SiteSettingsService } from './site-settings.service';
import { ApiMessage } from '../common/http/api-message.decorator';

@ApiTags('Admin site settings')
@ApiBearerAuth('admin-jwt')
@ApiUnauthorizedResponse({ description: 'A valid admin JWT is required.' })
@UseGuards(JwtAuthGuard)
@Controller('admin/site-settings')
export class AdminSiteSettingsController {
  constructor(private readonly siteSettings: SiteSettingsService) {}

  @Put()
  @ApiMessage('Site settings replaced successfully.')
  @ApiOkResponse({ description: 'Site settings were created or replaced.' })
  @ApiBadRequestResponse({ description: 'Input or logo media is invalid.' })
  replace(@Body() input: ReplaceSiteSettingsDto) {
    return this.siteSettings.replace(input);
  }

  @Patch()
  @ApiMessage('Site settings updated successfully.')
  @ApiOkResponse({ description: 'Site settings were partially updated.' })
  @ApiBadRequestResponse({ description: 'Input or logo media is invalid.' })
  @ApiNotFoundResponse({ description: 'Site settings do not exist.' })
  update(@Body() input: UpdateSiteSettingsDto) {
    return this.siteSettings.update(input);
  }
}
