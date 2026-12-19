import { PartialType } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, Matches, MaxLength, Min, MinLength } from 'class-validator';

export class CreatePracticeDto {
  @IsString() @MinLength(1) @MaxLength(120) @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/) slug!: string;
  @IsString() @MinLength(1) @MaxLength(160) title!: string;
  @IsString() @MinLength(1) @MaxLength(80) shortTitle!: string;
  @IsString() @MinLength(1) @MaxLength(10) number!: string;
  @IsInt() @Min(0) sortOrder!: number;
  @IsString() @MinLength(1) @MaxLength(240) headline!: string;
  @IsString() @MinLength(1) @MaxLength(10000) introduction!: string;
  @IsOptional() @IsString() @MaxLength(70) seoTitle?: string | null;
  @IsOptional() @IsString() @MaxLength(320) seoDescription?: string | null;
}

export class UpdatePracticeDto extends PartialType(CreatePracticeDto) {}
