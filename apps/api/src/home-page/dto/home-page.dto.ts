import { PartialType } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID, MaxLength, MinLength } from 'class-validator';

export class ReplaceHomePageDto {
  @IsString() @MinLength(1) @MaxLength(240) heroHeading!: string;
  @IsString() @MinLength(1) @MaxLength(20000) heroStatement!: string;
  @IsString() @MinLength(1) @MaxLength(160) heroCtaLabel!: string;
  @IsOptional() @IsUUID() heroImageId?: string | null;
  @IsOptional() @IsString() @MaxLength(240) heroImageCaption?: string | null;
  @IsString() @MinLength(1) @MaxLength(100) workLabel!: string;
  @IsString() @MinLength(1) @MaxLength(160) workCategoryLabel!: string;
  @IsString() @MinLength(1) @MaxLength(240) workHeading!: string;
  @IsString() @MinLength(1) @MaxLength(20000) workIntroduction!: string;
  @IsString() @MinLength(1) @MaxLength(160) workCtaLabel!: string;
  @IsString() @MinLength(1) @MaxLength(100) studioLabel!: string;
  @IsString() @MinLength(1) @MaxLength(240) studioHeading!: string;
  @IsString() @MinLength(1) @MaxLength(20000) studioIntroduction!: string;
  @IsString() @MinLength(1) @MaxLength(20000) studioDescription!: string;
  @IsString() @MinLength(1) @MaxLength(160) studioCtaLabel!: string;
  @IsOptional() @IsString() @MaxLength(160) studioFootnotePrimary?: string | null;
  @IsOptional() @IsString() @MaxLength(160) studioFootnoteSecondary?: string | null;
  @IsString() @MinLength(1) @MaxLength(100) practiceLabel!: string;
  @IsString() @MinLength(1) @MaxLength(240) practiceHeading!: string;
  @IsString() @MinLength(1) @MaxLength(100) contactLabel!: string;
  @IsString() @MinLength(1) @MaxLength(240) contactHeading!: string;
  @IsString() @MinLength(1) @MaxLength(20000) contactIntroduction!: string;
  @IsString() @MinLength(1) @MaxLength(160) contactCtaLabel!: string;
  @IsOptional() @IsString() @MaxLength(70) seoTitle?: string | null;
  @IsOptional() @IsString() @MaxLength(320) seoDescription?: string | null;
}
export class UpdateHomePageDto extends PartialType(ReplaceHomePageDto) {}
