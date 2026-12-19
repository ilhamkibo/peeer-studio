import { Type } from 'class-transformer';
import { PartialType } from '@nestjs/swagger';
import {
  IsArray, IsBoolean, IsIn, IsInt, IsOptional, IsString, IsUUID,
  Matches, Max, MaxLength, Min, MinLength, ValidateNested,
} from 'class-validator';

export class ProjectImageInputDto {
  @IsUUID() mediaId!: string;
  @IsOptional() @IsString() @MaxLength(240) caption?: string | null;
  @IsInt() @Min(0) sortOrder!: number;
}

export class ProjectNoteInputDto {
  @IsString() @MinLength(1) @MaxLength(160) title!: string;
  @IsString() @MinLength(1) @MaxLength(20000) body!: string;
  @IsInt() @Min(0) sortOrder!: number;
}

export class ProjectCreditInputDto {
  @IsString() @MinLength(1) @MaxLength(100) label!: string;
  @IsString() @MinLength(1) @MaxLength(240) value!: string;
  @IsInt() @Min(0) sortOrder!: number;
}

export class CreateProjectDto {
  @IsUUID() practiceId!: string;
  @IsString() @MinLength(1) @MaxLength(160) @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/) slug!: string;
  @IsString() @MinLength(1) @MaxLength(200) title!: string;
  @IsString() @MinLength(1) @MaxLength(20000) description!: string;
  @IsOptional() @IsString() @MaxLength(200) client?: string | null;
  @IsOptional() @IsString() @MaxLength(200) location?: string | null;
  @IsOptional() @IsInt() @Min(1800) @Max(2200) projectYear?: number | null;
  @IsOptional() @IsString() @MaxLength(100) area?: string | null;
  @IsOptional() @IsString() @MaxLength(240) scope?: string | null;
  @IsOptional() @IsString() @MaxLength(160) completionStatus?: string | null;
  @IsOptional() @IsString() @MaxLength(70) seoTitle?: string | null;
  @IsOptional() @IsString() @MaxLength(320) seoDescription?: string | null;
  @IsBoolean() isIndexable!: boolean;
  @IsIn(['DRAFT', 'PUBLISHED']) status!: 'DRAFT' | 'PUBLISHED';
  @IsInt() @Min(0) sortOrder!: number;
  @IsOptional() @IsInt() @Min(0) featuredOrder?: number | null;
  @IsOptional() @IsInt() @Min(0) navigationOrder?: number | null;

  @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => ProjectImageInputDto)
  images?: ProjectImageInputDto[];
  @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => ProjectNoteInputDto)
  notes?: ProjectNoteInputDto[];
  @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => ProjectCreditInputDto)
  credits?: ProjectCreditInputDto[];
}

export class UpdateProjectDto extends PartialType(CreateProjectDto) {}
