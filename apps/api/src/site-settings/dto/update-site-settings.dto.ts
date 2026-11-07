import { PartialType } from '@nestjs/swagger';
import { ReplaceSiteSettingsDto } from './replace-site-settings.dto';

export class UpdateSiteSettingsDto extends PartialType(
  ReplaceSiteSettingsDto,
) {}
