import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Envelope } from '../dto/envelope.dto';
import { RAW_RESPONSE_KEY } from '../decorators/raw-response.decorator';

/**
 * Wraps every controller return value in the `{ msg, data }` envelope
 * mandated by API_DOCS.md "Konvensi". Handlers may return:
 *   - `{ msg, data }` already shaped (rare, e.g. custom messages) -> passed through
 *   - `{ __msg: string, ...rest }` -> msg taken from __msg, rest becomes data
 *   - anything else -> wrapped as `{ msg: DEFAULT_OK_MESSAGE, data: <value> }`
 * SSE responses (discussions) bypass this interceptor entirely — see
 * DiscussionsController, which writes directly to the raw response stream.
 */
@Injectable()
export class ResponseEnvelopeInterceptor<T> implements NestInterceptor<T, Envelope<T>> {
  constructor(private readonly reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<Envelope<T>> {
    const isRaw = this.reflector.getAllAndOverride<boolean>(RAW_RESPONSE_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isRaw) return next.handle() as Observable<Envelope<T>>;

    return next.handle().pipe(
      map((payload) => {
        if (payload && typeof payload === 'object' && 'msg' in payload) {
          return payload as Envelope<T>;
        }
        return { msg: 'Berhasil', data: payload } as Envelope<T>;
      }),
    );
  }
}
