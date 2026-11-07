import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import ImageKit, { toFile } from '@imagekit/nodejs';
import { basename, extname } from 'node:path';
import { randomUUID } from 'node:crypto';
import type { MediaCategory } from './dto/upload-media.dto';

export type ImageKitUploadResult = {
  fileId: string;
  filePath: string;
  url: string;
  width: number | null;
  height: number | null;
  size: number | null;
};

@Injectable()
export class ImageKitService {
  private readonly client: ImageKit | null;
  private readonly baseFolder: string;
  private readonly environment: string;

  constructor(private readonly config: ConfigService) {
    const privateKey = config.get<string>('IMAGEKIT_PRIVATE_KEY');
    this.client = privateKey ? new ImageKit({ privateKey }) : null;
    this.baseFolder = this.normalizeFolder(
      config.get<string>('IMAGEKIT_FOLDER', '/peeer-studio'),
    );
    this.environment = this.normalizeSegment(
      config.get<string>(
        'IMAGEKIT_ENVIRONMENT',
        config.get('NODE_ENV') === 'production' ? 'production' : 'development',
      ),
    );
  }

  isConfigured() {
    return this.client !== null;
  }

  async upload(
    file: Express.Multer.File,
    category: MediaCategory,
    altText: string,
    mimeType: string,
  ): Promise<ImageKitUploadResult> {
    const client = this.getClient();
    const originalExtension = extname(file.originalname);
    const originalBaseName = basename(file.originalname, originalExtension);
    const safeBaseName =
      originalBaseName
        .normalize('NFKD')
        .replace(/[^A-Za-z0-9-]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 80) || 'image';
    const fileName = `${safeBaseName}-${randomUUID()}.${this.extensionFor(mimeType)}`;
    const folder = `${this.baseFolder}/${this.environment}/${category}`;

    const uploaded = await client.files.upload({
      file: await toFile(file.buffer, file.originalname),
      fileName,
      folder,
      useUniqueFileName: false,
      overwriteFile: false,
      description: altText,
      tags: ['peeer-studio', this.environment, category],
    });

    if (!uploaded.fileId || !uploaded.filePath || !uploaded.url) {
      throw new ServiceUnavailableException(
        'ImageKit returned an incomplete upload response.',
      );
    }

    return {
      fileId: uploaded.fileId,
      filePath: uploaded.filePath,
      url: uploaded.url,
      width: uploaded.width ?? null,
      height: uploaded.height ?? null,
      size: uploaded.size ?? null,
    };
  }

  async delete(fileId: string) {
    await this.getClient().files.delete(fileId);
  }

  private getClient() {
    if (!this.client) {
      throw new ServiceUnavailableException(
        'ImageKit is not configured. Set IMAGEKIT_PRIVATE_KEY.',
      );
    }

    return this.client;
  }

  private normalizeFolder(folder: string) {
    const normalized = folder
      .split('/')
      .filter(Boolean)
      .map((segment) => this.normalizeSegment(segment))
      .join('/');

    return `/${normalized || 'peeer-studio'}`;
  }

  private normalizeSegment(segment: string) {
    return segment.replace(/[^A-Za-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '');
  }

  private extensionFor(mimeType: string) {
    const extensions: Record<string, string> = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
      'image/avif': 'avif',
    };

    return extensions[mimeType] ?? 'image';
  }
}
