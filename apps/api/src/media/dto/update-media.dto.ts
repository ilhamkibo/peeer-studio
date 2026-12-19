import { IsString, MaxLength, MinLength } from 'class-validator';

export class UpdateMediaDto {
  @IsString()
  @MinLength(1)
  @MaxLength(1000)
  altText!: string;
}
