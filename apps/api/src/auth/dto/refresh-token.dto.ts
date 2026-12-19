import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';

export class RefreshTokenDto {
  @ApiProperty({ format: 'password' })
  @IsString()
  @MinLength(64)
  @MaxLength(512)
  refreshToken!: string;
}
