import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { ReplaceHomePageDto, UpdateHomePageDto } from './dto/home-page.dto';
const include = { heroImage: { select: { id: true, url: true, altText: true, width: true, height: true } } } as const;

@Injectable()
export class HomePageService {
  constructor(private readonly prisma: PrismaService) {}
  async find() { const page = await this.prisma.homePage.findUnique({ where: { id: 'main' }, include }); if (!page) throw new NotFoundException('Home page is not configured.'); return page; }
  async replace(input: ReplaceHomePageDto) { await this.assertMedia(input.heroImageId); return this.prisma.homePage.upsert({ where: { id: 'main' }, create: { id: 'main', ...input }, update: input, include }); }
  async update(input: UpdateHomePageDto) { await this.assertMedia(input.heroImageId); if (!(await this.prisma.homePage.findUnique({ where: { id: 'main' }, select: { id: true } }))) throw new NotFoundException('Home page is not configured.'); return this.prisma.homePage.update({ where: { id: 'main' }, data: input, include }); }
  private async assertMedia(id?: string | null) { if (id && !(await this.prisma.mediaAsset.findUnique({ where: { id }, select: { id: true } }))) throw new BadRequestException('The selected hero image does not exist.'); }
}
