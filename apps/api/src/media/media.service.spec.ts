import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ImageKitService } from './imagekit.service';
import { MediaService } from './media.service';

function createFile(buffer: Buffer): Express.Multer.File {
  return {
    fieldname: 'file',
    originalname: 'test.png',
    encoding: '7bit',
    mimetype: 'image/png',
    size: buffer.length,
    stream: undefined,
    destination: '',
    filename: '',
    path: '',
    buffer,
  } as unknown as Express.Multer.File;
}

describe('MediaService', () => {
  it('rejects content that is not a supported image', async () => {
    const service = new MediaService(
      {} as PrismaService,
      {} as ImageKitService,
    );

    await assert.rejects(
      service.upload(createFile(Buffer.from('not-an-image')), {
        altText: 'Invalid file',
        category: 'projects',
      }),
      (error) => error instanceof BadRequestException,
    );
  });

  it('stores ImageKit upload metadata in MediaAsset', async () => {
    let createInput: Record<string, unknown> | undefined;
    const prisma = {
      mediaAsset: {
        create: async (input: Record<string, unknown>) => {
          createInput = input;
          return input;
        },
      },
    } as unknown as PrismaService;
    const imageKit = {
      upload: async () => ({
        fileId: 'imagekit-file-id',
        filePath: '/peeer-studio/development/site/test.png',
        url: 'https://ik.imagekit.io/peeer/test.png',
        width: 100,
        height: 100,
        size: 8,
      }),
    } as unknown as ImageKitService;
    const service = new MediaService(prisma, imageKit);
    const pngSignature = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
    ]);

    await service.upload(createFile(pngSignature), {
      altText: 'Test image',
      category: 'site',
    });

    const data = createInput?.data as Record<string, unknown>;
    assert.equal(data.provider, 'imagekit');
    assert.equal(data.providerFileId, 'imagekit-file-id');
    assert.equal(data.mimeType, 'image/png');
    assert.equal(data.altText, 'Test image');
  });
});
