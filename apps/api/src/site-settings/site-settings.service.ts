import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ReplaceSiteSettingsDto } from './dto/replace-site-settings.dto';
import { UpdateSiteSettingsDto } from './dto/update-site-settings.dto';

const SITE_SETTINGS_ID = 'main';
const siteSettingsSelect = {
  id: true,
  studioName: true,
  tagline: true,
  city: true,
  country: true,
  foundedYear: true,
  contactName: true,
  phoneDisplay: true,
  phoneHref: true,
  instagramUrl: true,
  instagramHandle: true,
  defaultSeoTitle: true,
  defaultSeoDescription: true,
  logoId: true,
  logo: {
    select: {
      id: true,
      url: true,
      altText: true,
      mimeType: true,
      width: true,
      height: true,
    },
  },
  createdAt: true,
  updatedAt: true,
} as const;

@Injectable()
export class SiteSettingsService {
  constructor(private readonly prisma: PrismaService) {}

  async find() {
    const settings = await this.prisma.siteSettings.findUnique({
      where: { id: SITE_SETTINGS_ID },
      select: siteSettingsSelect,
    });

    if (!settings) {
      throw new NotFoundException('Site settings have not been configured.');
    }

    return settings;
  }

  async replace(input: ReplaceSiteSettingsDto) {
    await this.assertLogoExists(input.logoId);

    return this.prisma.siteSettings.upsert({
      where: { id: SITE_SETTINGS_ID },
      update: input,
      create: { id: SITE_SETTINGS_ID, ...input },
      select: siteSettingsSelect,
    });
  }

  async update(input: UpdateSiteSettingsDto) {
    await this.assertLogoExists(input.logoId);

    const existing = await this.prisma.siteSettings.findUnique({
      where: { id: SITE_SETTINGS_ID },
      select: { id: true },
    });

    if (!existing) {
      throw new NotFoundException(
        'Site settings do not exist. Use PUT to create them first.',
      );
    }

    return this.prisma.siteSettings.update({
      where: { id: SITE_SETTINGS_ID },
      data: input,
      select: siteSettingsSelect,
    });
  }

  private async assertLogoExists(logoId?: string | null) {
    if (!logoId) return;

    const logo = await this.prisma.mediaAsset.findUnique({
      where: { id: logoId },
      select: { id: true },
    });

    if (!logo) {
      throw new BadRequestException('The selected logo media does not exist.');
    }
  }
}
