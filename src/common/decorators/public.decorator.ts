import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';

/** Marks a route as not requiring `Authorization: Bearer <accessToken>` (API_DOCS.md Auth column "NONE"). */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
