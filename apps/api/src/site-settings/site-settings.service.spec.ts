import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SiteSettingsService } from './site-settings.service';

describe('SiteSettingsService', () => {
  it('returns 404 when the singleton has not been configured', async () => {
    const prisma = {
      siteSettings: { findUnique: async () => null },
    } as unknown as PrismaService;
    const service = new SiteSettingsService(prisma);

    await assert.rejects(
      service.find(),
      (error) => error instanceof NotFoundException,
    );
  });

  it('does not expose provider internals in the public logo selection', async () => {
    let query: Record<string, unknown> | undefined;
    const prisma = {
      siteSettings: {
        findUnique: async (input: Record<string, unknown>) => {
          query = input;
          return { id: 'main' };
        },
      },
    } as unknown as PrismaService;
    const service = new SiteSettingsService(prisma);

    await service.find();

    const select = query?.select as {
      logo: { select: Record<string, boolean> };
    };
    assert.equal(select.logo.select.url, true);
    assert.equal(select.logo.select.providerFileId, undefined);
    assert.equal(select.logo.select.filePath, undefined);
  });

  it('rejects a logo that does not exist', async () => {
    const prisma = {
      mediaAsset: { findUnique: async () => null },
    } as unknown as PrismaService;
    const service = new SiteSettingsService(prisma);

    await assert.rejects(
      service.update({ logoId: '33333333-3333-4333-8333-333333333399' }),
      (error) => error instanceof BadRequestException,
    );
  });
});
