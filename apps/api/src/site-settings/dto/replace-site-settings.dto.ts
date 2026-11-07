import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class ReplaceSiteSettingsDto {
  @ApiProperty({ example: 'Peeer Studio', maxLength: 160 })
  @IsString()
  @MinLength(1)
  @MaxLength(160)
  studioName!: string;

  @ApiProperty({ example: 'Architecture & interior studio', maxLength: 240 })
  @IsString()
  @MinLength(1)
  @MaxLength(240)
  tagline!: string;

  @ApiProperty({ example: 'Jakarta', maxLength: 100 })
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  city!: string;

  @ApiProperty({ example: 'Indonesia', maxLength: 100 })
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  country!: string;

  @ApiProperty({ example: 2024 })
  @IsInt()
  @Min(1800)
  @Max(new Date().getFullYear())
  foundedYear!: number;

  @ApiProperty({ example: 'M. Farras Oktavianto', maxLength: 160 })
  @IsString()
  @MinLength(1)
  @MaxLength(160)
  contactName!: string;

  @ApiProperty({ example: '+62 821-3255-3763', maxLength: 50 })
  @IsString()
  @MinLength(1)
  @MaxLength(50)
  phoneDisplay!: string;

  @ApiProperty({ example: '+6282132553763', maxLength: 50 })
  @IsString()
  @Matches(/^\+[1-9]\d{6,14}$/)
  @MaxLength(50)
  phoneHref!: string;

  @ApiProperty({ example: 'https://www.instagram.com/peeer.studio/' })
  @IsUrl({ require_protocol: true })
  instagramUrl!: string;

  @ApiProperty({ example: '@peeer.studio', maxLength: 100 })
  @IsString()
  @Matches(/^@[A-Za-z0-9._]+$/)
  @MaxLength(100)
  instagramHandle!: string;

  @ApiProperty({
    example: 'Peeer Studio — Architecture & Interior Studio, Jakarta',
    maxLength: 70,
  })
  @IsString()
  @MinLength(1)
  @MaxLength(70)
  defaultSeoTitle!: string;

  @ApiProperty({ maxLength: 320 })
  @IsString()
  @MinLength(1)
  @MaxLength(320)
  defaultSeoDescription!: string;

  @ApiPropertyOptional({
    type: String,
    format: 'uuid',
    nullable: true,
    description: 'MediaAsset ID used as the site logo.',
  })
  @IsOptional()
  @IsUUID()
  logoId?: string | null;
}
