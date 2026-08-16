import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from '@nestjs/common';
import { Response } from 'express';

/**
 * Global fallback filter. Renders any HttpException (that isn't the 400
 * validation case handled by ValidationExceptionFilter) into the `{ msg }`
 * envelope, and any unhandled non-HTTP error as a generic 500 without
 * leaking internals — full error is still logged server-side.
 */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const body = exception.getResponse();
      // Every service in this codebase throws `{ msg: ... }` (the API_DOCS.md
      // envelope shape); Nest's own built-in exceptions (e.g. a bare
      // `new UnauthorizedException()`) instead default to `{ message: ... }`.
      // This used to only check `.message`, which meant `.msg` -- the
      // overwhelming majority of thrown exceptions -- fell through to the
      // 'Galat.' fallback below, hiding every real error message.
      const bodyObj = body as { msg?: unknown; message?: unknown };
      const msg = typeof body === 'string' ? body : (bodyObj.msg ?? bodyObj.message ?? 'Galat.');
      const extra = typeof body === 'object' ? body : {};
      response.status(status).json({ ...extra, msg });
      return;
    }

    this.logger.error(exception instanceof Error ? exception.stack : exception);
    response.status(500).json({ msg: 'Terjadi galat pada server. Coba lagi nanti.' });
  }
}
