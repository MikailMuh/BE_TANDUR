import { SetMetadata } from '@nestjs/common';
import { Role } from '@prisma/client';

export const ROLES_KEY = 'roles';

/** Restricts a route to the given roles, checked by RolesGuard against the JWT payload's `roles` claim. */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
