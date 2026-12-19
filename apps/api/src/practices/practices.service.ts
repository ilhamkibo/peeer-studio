import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { CreatePracticeDto, UpdatePracticeDto } from './dto/practice.dto';

@Injectable()
export class PracticesService {
  constructor(private readonly prisma: PrismaService) {}

  list(admin = false) {
    return this.prisma.practice.findMany({
      orderBy: { sortOrder: 'asc' },
      include: {
        projects: admin
          ? { select: { id: true, slug: true, title: true, status: true } }
          : { where: { status: 'PUBLISHED' }, select: { id: true, slug: true, title: true } },
      },
    });
  }

  async findBySlug(slug: string) {
    const practice = await this.prisma.practice.findUnique({
      where: { slug },
      include: {
        projects: {
          where: { status: 'PUBLISHED' },
          orderBy: { sortOrder: 'asc' },
          include: { images: { orderBy: { sortOrder: 'asc' }, include: { media: true } } },
        },
      },
    });
    if (!practice) throw new NotFoundException('Practice not found.');
    return practice;
  }

  create(input: CreatePracticeDto) {
    return this.handleConflict(() => this.prisma.practice.create({ data: input }));
  }

  async update(id: string, input: UpdatePracticeDto) {
    await this.assertExists(id);
    return this.handleConflict(() => this.prisma.practice.update({ where: { id }, data: input }));
  }

  async remove(id: string) {
    await this.assertExists(id);
    const projects = await this.prisma.project.count({ where: { practiceId: id } });
    if (projects) throw new ConflictException('Move or delete this practice’s projects first.');
    await this.prisma.practice.delete({ where: { id } });
    return { deleted: true };
  }

  private async assertExists(id: string) {
    if (!(await this.prisma.practice.findUnique({ where: { id }, select: { id: true } }))) {
      throw new NotFoundException('Practice not found.');
    }
  }

  private async handleConflict<T>(operation: () => Promise<T>) {
    try { return await operation(); } catch (error) {
      if (typeof error === 'object' && error && 'code' in error && error.code === 'P2002') {
        throw new ConflictException('Slug or sort order is already in use.');
      }
      throw error;
    }
  }
}
