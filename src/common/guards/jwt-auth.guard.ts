import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { AuthenticatedUser } from '../interfaces/authenticated-user.interface';
import { ErrorCode } from '../constants/error-codes';

/**
 * Global guard (registered in AppModule via APP_GUARD). Verifies the
 * `Authorization: Bearer <accessToken>` header against JWT_ACCESS_SECRET and
 * attaches the decoded payload to `req.user`. Routes marked `@Public()` skip
 * verification entirely (signup/signin/etc — see API_DOCS.md Auth column).
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const req = context.switchToHttp().getRequest<Request & { user?: AuthenticatedUser }>();
    const header = req.header('authorization');
    const token = header?.startsWith('Bearer ') ? header.slice(7) : undefined;
    if (!token) {
      throw new UnauthorizedException({ msg: 'Token tidak valid.' });
    }

    try {
      const payload = await this.jwt.verifyAsync<AuthenticatedUser>(token, {
        secret: process.env.JWT_ACCESS_SECRET,
      });
      req.user = { userId: payload.userId, roles: payload.roles };
      return true;
    } catch (err) {
      const expired = err instanceof Error && err.name === 'TokenExpiredError';
      throw new UnauthorizedException({
        msg: expired ? 'Token kedaluwarsa.' : 'Token tidak valid.',
        code: expired ? ErrorCode.AUTH_TOKEN_EXPIRED : undefined,
      });
    }
  }
}
