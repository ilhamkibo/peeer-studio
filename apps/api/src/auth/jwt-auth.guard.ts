import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import { PrismaService } from '../prisma/prisma.service';
import type { AdminJwtPayload, AuthenticatedAdmin } from './auth.types';

export type AuthenticatedRequest = Request & { admin: AuthenticatedAdmin };

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = this.extractToken(request);

    if (!token) throw new UnauthorizedException('A bearer token is required.');

    try {
      const payload = await this.jwt.verifyAsync<AdminJwtPayload>(token);
      if (payload.type !== 'access') throw new UnauthorizedException();
      const admin = await this.prisma.adminUser.findUnique({
        where: { id: payload.sub },
        select: { id: true, email: true, displayName: true, isActive: true },
      });

      if (!admin?.isActive || admin.email !== payload.email) {
        throw new UnauthorizedException();
      }

      request.admin = {
        id: admin.id,
        email: admin.email,
        displayName: admin.displayName,
      };
      return true;
    } catch {
      throw new UnauthorizedException('The admin session is invalid or expired.');
    }
  }

  private extractToken(request: Request) {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type?.toLowerCase() === 'bearer' ? token : undefined;
  }
}
