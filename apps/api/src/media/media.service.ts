import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UploadMediaDto } from './dto/upload-media.dto';
import { ImageKitService } from './imagekit.service';

const MAX_ORIGINAL_NAME_LENGTH = 255;

@Injectable()
export class MediaService {
  private readonly logger = new Logger(MediaService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly imageKit: ImageKitService,
  ) {}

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
