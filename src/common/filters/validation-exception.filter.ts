import { ArgumentsHost, BadRequestException, Catch, ExceptionFilter } from '@nestjs/common';
import { Response } from 'express';
import { ValidationError } from 'class-validator';

/**
 * Converts Nest's default class-validator BadRequestException into the
 * field->messages map shape from API_DOCS.md "Error validasi":
 *   { "msg": { "email": ["Format email tidak valid."] } }
 * Requires ValidationPipe's `exceptionFactory` to pass through raw
 * ValidationError[] (wired in main.ts), otherwise falls back to a generic
 * single-field message.
 */
@Catch(BadRequestException)
export class ValidationExceptionFilter implements ExceptionFilter {
  catch(exception: BadRequestException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const body = exception.getResponse() as
      | {
          message?: ValidationError[] | string[] | string;
          fieldErrors?: Record<string, string[]>;
          msg?: unknown;
        }
      | string;

    // Some BadRequestExceptions are already shaped as this codebase's own
    // { msg: ... } envelope (e.g. IdempotencyInterceptor's field-error map) --
    // pass them straight through instead of trying to reinterpret them as
    // class-validator's raw ValidationError[] shape below, which only exists
    // on the one thrown by ValidationPipe's exceptionFactory in main.ts.
    if (typeof body === 'object' && body.msg !== undefined) {
      response.status(400).json({ msg: body.msg });
      return;
    }

    if (typeof body === 'object' && body.fieldErrors) {
      response.status(400).json({ msg: body.fieldErrors });
      return;
    }

    if (typeof body === 'object' && Array.isArray(body.message)) {
      const fieldErrors: Record<string, string[]> = {};
      for (const item of body.message as (ValidationError | string)[]) {
        if (typeof item === 'string') {
          fieldErrors._ = [...(fieldErrors._ ?? []), item];
          continue;
        }
        fieldErrors[item.property] = Object.values(item.constraints ?? {});
      }
      response.status(400).json({ msg: fieldErrors });
      return;
    }

    const message = typeof body === 'string' ? body : (body.message ?? 'Validasi gagal.');
    response.status(400).json({ msg: message });
  }
}
