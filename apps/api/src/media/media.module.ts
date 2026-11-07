import { Module } from '@nestjs/common';
import { ImageKitService } from './imagekit.service';
import { MediaController } from './media.controller';
import { MediaService } from './media.service';

@Module({
  controllers: [MediaController],
  providers: [ImageKitService, MediaService],
  exports: [ImageKitService, MediaService],
})
export class MediaModule {}
