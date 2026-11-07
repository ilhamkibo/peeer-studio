import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { compare } from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import type { AdminJwtPayload, AuthenticatedAdmin } from './auth.types';
import type { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async login(input: LoginDto) {
    const email = input.email.trim().toLowerCase();
    const admin = await this.prisma.adminUser.findUnique({ where: { email } });

    if (
      !admin ||
      !admin.isActive ||
      !(await compare(input.password, admin.passwordHash))
    ) {
      throw new UnauthorizedException('Email or password is incorrect.');
    }

    const expiresIn = Number(
      this.config.get<string>('JWT_EXPIRES_IN_SECONDS', '28800'),
    );
    if (!Number.isSafeInteger(expiresIn) || expiresIn <= 0) {
      throw new Error('JWT_EXPIRES_IN_SECONDS must be a positive integer.');
    }
    const payload: AdminJwtPayload = { sub: admin.id, email: admin.email };
    const accessToken = await this.jwt.signAsync(payload, { expiresIn });

    await this.prisma.adminUser.update({
      where: { id: admin.id },
      data: { lastLoginAt: new Date() },
    });

    return {
      accessToken,
      tokenType: 'Bearer',
      expiresIn,
      user: this.toPublicAdmin(admin),
    };
  }

  toPublicAdmin(admin: AuthenticatedAdmin): AuthenticatedAdmin {
    return {
      id: admin.id,
      email: admin.email,
      displayName: admin.displayName,
    };
  }
}
