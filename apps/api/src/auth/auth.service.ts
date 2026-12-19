import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { compare } from 'bcryptjs';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service';
import type { AdminJwtPayload, AuthenticatedAdmin } from './auth.types';
import type { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  private static readonly DUMMY_PASSWORD_HASH = '$2b$12$LQv3c1yqBWVHxkd0LHAkCOY5RMt4GfZLrq1yO2NwHwU5FzFhV0VqK';
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async login(input: LoginDto) {
    const email = input.email.trim().toLowerCase();
    const admin = await this.prisma.adminUser.findUnique({ where: { email } });

    const passwordMatches = await compare(
      input.password,
      admin?.passwordHash ?? AuthService.DUMMY_PASSWORD_HASH,
    );
    if (!admin || !admin.isActive || !passwordMatches) {
      throw new UnauthorizedException('Email or password is incorrect.');
    }

    await this.prisma.adminUser.update({
      where: { id: admin.id },
      data: { lastLoginAt: new Date() },
    });

    return this.createSession(admin);
  }

  async refresh(refreshToken: string) {
    const tokenHash = this.hashToken(refreshToken);
    const session = await this.prisma.adminSession.findUnique({
      where: { tokenHash },
      include: { admin: true },
    });

    if (!session || session.expiresAt <= new Date() || !session.admin.isActive) {
      throw new UnauthorizedException('The refresh token is invalid or expired.');
    }
    if (session.revokedAt) {
      await this.prisma.adminSession.updateMany({
        where: { familyId: session.familyId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      throw new UnauthorizedException('Refresh token reuse was detected. The session was revoked.');
    }

    // A refresh token is single-use. Rotation limits the impact of token theft.
    return this.prisma.$transaction(async (tx) => {
      const revoked = await tx.adminSession.updateMany({
        where: { id: session.id, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      if (revoked.count !== 1) {
        throw new UnauthorizedException('The refresh token has already been used.');
      }
      return this.createSession(session.admin, tx, session.familyId);
    });
  }

  async logout(refreshToken: string) {
    const session = await this.prisma.adminSession.findUnique({
      where: { tokenHash: this.hashToken(refreshToken) },
      select: { familyId: true },
    });
    if (session) {
      await this.prisma.adminSession.updateMany({
        where: { familyId: session.familyId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
    return { revoked: true };
  }

  private async createSession(
    admin: AuthenticatedAdmin,
    prisma: Pick<PrismaService, 'adminSession'> = this.prisma,
    familyId: string = randomUUID(),
  ) {
    const expiresIn = this.positiveInteger('JWT_EXPIRES_IN_SECONDS', 900);
    const refreshExpiresIn = this.positiveInteger(
      'REFRESH_TOKEN_EXPIRES_IN_SECONDS',
      2_592_000,
    );
    const payload: AdminJwtPayload = {
      sub: admin.id,
      email: admin.email,
      type: 'access',
    };
    const accessToken = await this.jwt.signAsync(payload, { expiresIn });
    const refreshToken = randomBytes(48).toString('base64url');
    await prisma.adminSession.deleteMany({
      where: { adminId: admin.id, expiresAt: { lt: new Date() } },
    });
    await prisma.adminSession.create({
      data: {
        adminId: admin.id,
        familyId: familyId as ReturnType<typeof randomUUID>,
        tokenHash: this.hashToken(refreshToken),
        expiresAt: new Date(Date.now() + refreshExpiresIn * 1000),
      },
    });

    return {
      accessToken,
      refreshToken,
      tokenType: 'Bearer',
      expiresIn,
      refreshExpiresIn,
      user: this.toPublicAdmin(admin),
    };
  }

  private hashToken(token: string) {
    return createHash('sha256').update(token).digest('hex');
  }

  private positiveInteger(key: string, fallback: number) {
    const value = Number(this.config.get<string>(key, String(fallback)));
    if (!Number.isSafeInteger(value) || value <= 0) {
      throw new Error(`${key} must be a positive integer.`);
    }
    return value;
  }

  toPublicAdmin(admin: AuthenticatedAdmin): AuthenticatedAdmin {
    return {
      id: admin.id,
      email: admin.email,
      displayName: admin.displayName,
    };
  }
}
