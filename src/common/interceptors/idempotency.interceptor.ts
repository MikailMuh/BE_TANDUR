import {
  BadRequestException,
  CallHandler,
  ConflictException,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request, Response } from 'express';
import { Observable, from, of } from 'rxjs';
import { switchMap, tap } from 'rxjs/operators';
import { PrismaService } from '../../prisma/prisma.service';
import { ErrorCode } from '../constants/error-codes';
import { RAW_RESPONSE_KEY } from '../decorators/raw-response.decorator';

const IDEMPOTENCY_TTL_HOURS = 24;
const UUID_V4_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * Enforces the mandatory `Idempotency-Key` header on POST/PATCH/PUT/DELETE
 * (API_DOCS.md "Konvensi"). Replays the stored response for a key seen in
 * the last 24h instead of re-running the handler — the prerequisite for
 * offline retry queues per PRD.md section 6.2 ("setiap permintaan tulis
 * membawa kunci idempotensi").
 *
 * A second request arriving while the first is still in flight (no stored
 * response yet, key already exists) gets 409 IDEMPOTENCY_IN_PROGRESS instead
 * of executing concurrently.
 */
@Injectable()
export class IdempotencyInterceptor implements NestInterceptor {
  constructor(
    private readonly prisma: PrismaService,
    private readonly reflector: Reflector,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const isRaw = this.reflector.getAllAndOverride<boolean>(RAW_RESPONSE_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isRaw) return next.handle();

    const req = context.switchToHttp().getRequest<Request>();
    const res = context.switchToHttp().getResponse<Response>();
    const mutating = ['POST', 'PATCH', 'PUT', 'DELETE'].includes(req.method);
    if (!mutating) return next.handle();

    const key = req.header('Idempotency-Key');
    if (!key || !UUID_V4_RE.test(key)) {
      throw new BadRequestException({
        msg: { idempotencyKey: ['Header Idempotency-Key wajib berupa UUID v4.'] },
      });
    }

    return from(this.prisma.idempotencyRecord.findUnique({ where: { key } })).pipe(
      switchMap((existing) => {
        if (existing) {
          if (existing.responseStatus === 0) {
            throw new ConflictException({
              msg: 'Permintaan dengan kunci ini sedang diproses.',
              code: ErrorCode.IDEMPOTENCY_IN_PROGRESS,
            });
          }
          res.status(existing.responseStatus);
          return of(existing.responseBody);
        }

        const userId = (req as Request & { user?: { userId: string } }).user?.userId;
        const claim = this.prisma.idempotencyRecord.create({
          data: {
            key,
            userId,
            method: req.method,
            path: req.originalUrl,
            responseStatus: 0, // 0 == "in flight" sentinel, replaced once the handler resolves
            responseBody: {},
            expiresAt: new Date(Date.now() + IDEMPOTENCY_TTL_HOURS * 60 * 60 * 1000),
          },
        });

        return from(claim).pipe(
          switchMap(() =>
            next.handle().pipe(
              tap({
                next: async (body) => {
                  await this.prisma.idempotencyRecord.update({
                    where: { key },
                    data: { responseStatus: res.statusCode || 200, responseBody: body as object },
                  });
                },
                error: async () => {
                  // Let a failed request be retried with the same key instead of permanently
                  // wedging it in the "in flight" state.
                  await this.prisma.idempotencyRecord
                    .delete({ where: { key } })
                    .catch(() => undefined);
                },
              }),
            ),
          ),
        );
      }),
    );
  }
}
