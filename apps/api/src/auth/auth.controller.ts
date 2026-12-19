import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { AuthenticatedRequest, JwtAuthGuard } from './jwt-auth.guard';
import { ApiMessage } from '../common/http/api-message.decorator';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @ApiMessage('Login successful.')
  @ApiOkResponse({ description: 'Returns a signed admin access token.' })
  @ApiUnauthorizedResponse({ description: 'Email or password is incorrect.' })
  login(@Body() input: LoginDto) {
    return this.auth.login(input);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @ApiMessage('Session refreshed successfully.')
  refresh(@Body() input: RefreshTokenDto) {
    return this.auth.refresh(input.refreshToken);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiMessage('Session revoked successfully.')
  logout(@Body() input: RefreshTokenDto) {
    return this.auth.logout(input.refreshToken);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('admin-jwt')
  @ApiMessage('Authenticated admin retrieved.')
  @ApiOkResponse({ description: 'Returns the authenticated admin.' })
  @ApiUnauthorizedResponse({ description: 'The admin session is invalid.' })
  me(@Req() request: AuthenticatedRequest) {
    return request.admin;
  }
}
