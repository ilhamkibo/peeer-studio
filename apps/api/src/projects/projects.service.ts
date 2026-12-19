import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { CreateProjectDto, UpdateProjectDto } from './dto/project.dto';
import type { Prisma } from '../generated/prisma/client';

const projectInclude = {
  practice: true,
  images: {
    orderBy: { sortOrder: 'asc' as const },
    include: { media: { select: { id: true, url: true, altText: true, mimeType: true, width: true, height: true } } },
  },
  notes: { orderBy: { sortOrder: 'asc' as const } },
  credits: { orderBy: { sortOrder: 'asc' as const } },
} as const;

@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  list(admin = false) {
    return this.prisma.project.findMany({
      where: admin ? undefined : { status: 'PUBLISHED' },
      orderBy: [{ sortOrder: 'asc' }, { updatedAt: 'desc' }],
      include: projectInclude,
    });
  }

  async findBySlug(slug: string, admin = false) {
    const project = await this.prisma.project.findFirst({
      where: { slug, ...(admin ? {} : { status: 'PUBLISHED' }) },
      include: projectInclude,
    });
    if (!project) throw new NotFoundException('Project not found.');
    return project;
  }

  create(input: CreateProjectDto) {
    return this.save(undefined, input);
  }

  async update(id: string, input: UpdateProjectDto) {
    if (!(await this.prisma.project.findUnique({ where: { id }, select: { id: true } }))) {
      throw new NotFoundException('Project not found.');
    }
    return this.save(id, input);
  }

  async remove(id: string) {
    if (!(await this.prisma.project.findUnique({ where: { id }, select: { id: true } }))) {
      throw new NotFoundException('Project not found.');
    }
    await this.prisma.project.delete({ where: { id } });
    return { deleted: true };
  }

  private async save(id: string | undefined, input: CreateProjectDto | UpdateProjectDto) {
    const { images, notes, credits, ...fields } = input;
    const data = {
      ...fields,
      ...(fields.status === 'PUBLISHED'
        ? { publishedAt: id
            ? (await this.prisma.project.findUnique({ where: { id }, select: { publishedAt: true } }))?.publishedAt ?? new Date()
            : new Date() }
        : fields.status === 'DRAFT' ? { publishedAt: null } : {}),
    };

    try {
      return await this.prisma.$transaction(async (tx) => {
        const project = id
          ? await tx.project.update({ where: { id }, data: data as Prisma.ProjectUncheckedUpdateInput })
          : await tx.project.create({ data: data as Prisma.ProjectUncheckedCreateInput });

        if (images) {
          await tx.projectImage.deleteMany({ where: { projectId: project.id } });
          if (images.length) await tx.projectImage.createMany({ data: images.map((item) => ({ ...item, projectId: project.id })) });
        }
        if (notes) {
          await tx.projectNote.deleteMany({ where: { projectId: project.id } });
          if (notes.length) await tx.projectNote.createMany({ data: notes.map((item) => ({ ...item, projectId: project.id })) });
        }
        if (credits) {
          await tx.projectCredit.deleteMany({ where: { projectId: project.id } });
          if (credits.length) await tx.projectCredit.createMany({ data: credits.map((item) => ({ ...item, projectId: project.id })) });
        }
        return tx.project.findUniqueOrThrow({ where: { id: project.id }, include: projectInclude });
      });
    } catch (error) {
      if (typeof error === 'object' && error && 'code' in error && error.code === 'P2002') {
        throw new ConflictException('Slug or display order is already in use.');
      }
      if (typeof error === 'object' && error && 'code' in error && error.code === 'P2003') {
        throw new ConflictException('A selected practice or media item does not exist.');
      }
      throw error;
    }
  }
}
