import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UploadMediaDto } from './dto/upload-media.dto';
import { ImageKitService } from './imagekit.service';
import type { UpdateMediaDto } from './dto/update-media.dto';

const MAX_ORIGINAL_NAME_LENGTH = 255;

@Injectable()
export class MediaService {
  private readonly logger = new Logger(MediaService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly imageKit: ImageKitService,
  ) {}

  list() {
    return this.prisma.mediaAsset.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true, url: true, altText: true, mimeType: true, width: true,
        height: true, sizeBytes: true, originalName: true, createdAt: true,
        _count: { select: { projectImages: true, siteLogoFor: true, homeHeroFor: true } },
      },
    });
  }

  async update(id: string, input: UpdateMediaDto) {
    await this.assertExists(id);
    return this.prisma.mediaAsset.update({ where: { id }, data: input });
  }

  async remove(id: string) {
    const media = await this.prisma.mediaAsset.findUnique({
      where: { id },
      include: { _count: { select: { projectImages: true, siteLogoFor: true, homeHeroFor: true } } },
    });
    if (!media) throw new NotFoundException('Media not found.');
    const used = media._count.projectImages + media._count.siteLogoFor + media._count.homeHeroFor;
    if (used) throw new ConflictException('Detach this image from all content before deleting it.');
    await this.prisma.mediaAsset.delete({ where: { id } });
    try { await this.imageKit.delete(media.providerFileId); }
    catch (error) { this.logger.error(`Could not delete provider file ${media.providerFileId}.`, error); }
    return { deleted: true };
  }

  async upload(file: Express.Multer.File | undefined, input: UploadMediaDto) {
    if (!file) {
      throw new BadRequestException('An image file is required.');
    }

    const mimeType = this.detectImageMimeType(file.buffer);
    if (!mimeType) {
      throw new BadRequestException(
        'Only valid JPEG, PNG, WebP, and AVIF images are accepted.',
      );
    }

    const uploaded = await this.imageKit.upload(
      file,
      input.category,
      input.altText,
      mimeType,
    );

    try {
      return await this.prisma.mediaAsset.create({
        data: {
          provider: 'imagekit',
          providerFileId: uploaded.fileId,
          filePath: uploaded.filePath,
          url: uploaded.url,
          altText: input.altText,
          mimeType,
          width: uploaded.width,
          height: uploaded.height,
          sizeBytes: uploaded.size,
          originalName: file.originalname.slice(0, MAX_ORIGINAL_NAME_LENGTH),
        },
      });
    } catch (error) {
      await this.cleanupUpload(uploaded.fileId);
      throw new InternalServerErrorException(
        'The image was uploaded but its metadata could not be saved.',
        { cause: error },
      );
    }
  }

  private async cleanupUpload(fileId: string) {
    try {
      await this.imageKit.delete(fileId);
    } catch (cleanupError) {
      this.logger.error(
        `Failed to clean up ImageKit file ${fileId}.`,
        cleanupError,
      );
    }
  }

  private async assertExists(id: string) {
    if (!(await this.prisma.mediaAsset.findUnique({ where: { id }, select: { id: true } }))) {
      throw new NotFoundException('Media not found.');
    }
  }

  private detectImageMimeType(buffer: Buffer) {
    if (buffer.length >= 3 && buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) {
      return 'image/jpeg';
    }

    if (
      buffer.length >= 8 &&
      buffer.subarray(0, 8).equals(
        Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      )
    ) {
      return 'image/png';
    }

    if (
      buffer.length >= 12 &&
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    ) {
      return 'image/webp';
    }

    if (buffer.length >= 12) {
      const brand = buffer.subarray(4, 12).toString('ascii');
      if (brand === 'ftypavif' || brand === 'ftypavis') {
        return 'image/avif';
      }
    }

    return null;
  }
}
