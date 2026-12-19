import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Param,
  ParseUUIDPipe,
  Patch,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiConsumes,
  ApiCreatedResponse,
  ApiBearerAuth,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { MEDIA_CATEGORIES, UploadMediaDto } from './dto/upload-media.dto';
import { MediaService } from './media.service';
import { ApiMessage } from '../common/http/api-message.decorator';
import { UpdateMediaDto } from './dto/update-media.dto';

const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;

@ApiTags('Admin media')
@ApiBearerAuth('admin-jwt')
@ApiUnauthorizedResponse({ description: 'A valid admin JWT is required.' })
@UseGuards(JwtAuthGuard)
@Controller('admin/media')
export class MediaController {
  constructor(private readonly media: MediaService) {}

  @Get()
  list() {
    return this.media.list();
  }

  @Post()
  @ApiMessage('Media uploaded successfully.')
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: MAX_IMAGE_SIZE_BYTES, files: 1 },
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file', 'altText'],
      properties: {
        file: { type: 'string', format: 'binary' },
        altText: { type: 'string', maxLength: 1000 },
        category: {
          type: 'string',
          enum: [...MEDIA_CATEGORIES],
          default: 'projects',
        },
      },
    },
  })
  @ApiCreatedResponse({ description: 'Image uploaded and MediaAsset created.' })
  @ApiBadRequestResponse({ description: 'Image or metadata is invalid.' })
  upload(
    @UploadedFile() file: Express.Multer.File | undefined,
    @Body() input: UploadMediaDto,
  ) {
    return this.media.upload(file, input);
  }

  @Patch(':id')
  @ApiMessage('Media metadata updated.')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: UpdateMediaDto,
  ) {
    return this.media.update(id, input);
  }

  @Delete(':id')
  @ApiMessage('Media deleted.')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.media.remove(id);
  }
}
