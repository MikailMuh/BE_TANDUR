import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '@prisma/client';
import { Request } from 'express';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { AuthenticatedUser } from '../interfaces/authenticated-user.interface';

/**
 * Route-level guard for `@Roles(Role.ADMIN)` etc (API_DOCS.md Auth column
 * "ADMIN" on the admin endpoints). Runs after JwtAuthGuard, which populates
 * `req.user`. No `@Roles()` on a route means any authenticated user passes.
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required || required.length === 0) return true;

    const req = context.switchToHttp().getRequest<Request & { user?: AuthenticatedUser }>();
    const userRoles = req.user?.roles ?? [];
    const allowed = required.some((role) => userRoles.includes(role));
    if (!allowed) {
      throw new ForbiddenException({ msg: 'Akses ditolak.' });
    }
    return true;
  }
}
