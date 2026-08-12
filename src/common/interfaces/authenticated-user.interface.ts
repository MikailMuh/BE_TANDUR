import { Role } from '@prisma/client';

/** Shape of the decoded access-token payload, attached to `req.user` by JwtAuthGuard. */
export interface AuthenticatedUser {
  userId: string;
  roles: Role[];
}
