import { Role } from '@prisma/client';
export interface AuthenticatedUser {
    userId: string;
    roles: Role[];
}
