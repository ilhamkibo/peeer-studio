import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export const MEDIA_CATEGORIES = ['site', 'projects'] as const;
export type MediaCategory = (typeof MEDIA_CATEGORIES)[number];

export class UploadMediaDto {
  @ApiProperty({
    description: 'Accessible description of the image.',
    maxLength: 1000,
  })
  @IsString()
  @MinLength(1)
  @MaxLength(1000)
  altText!: string;

  @ApiPropertyOptional({
    enum: MEDIA_CATEGORIES,
    default: 'projects',
  })
  @IsOptional()
  @IsIn(MEDIA_CATEGORIES)
  category: MediaCategory = 'projects';
}
