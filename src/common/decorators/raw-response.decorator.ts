import { SetMetadata } from '@nestjs/common';

export const RAW_RESPONSE_KEY = 'rawResponse';

/** Marks a route (e.g. SSE streaming) as writing directly to the raw `Response` via `@Res()`, so ResponseEnvelopeInterceptor and IdempotencyInterceptor skip touching it — see DiscussionsController.sendMessage. */
export const RawResponse = () => SetMetadata(RAW_RESPONSE_KEY, true);
