import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { ScheduleModule } from '@nestjs/schedule';
import { PrismaModule } from './prisma/prisma.module';
import { MailerModule } from './common/mailer/mailer.module';
import { StorageModule } from './common/storage/storage.module';
import { HealthModule } from './modules/health/health.module';
import { AuthModule } from './modules/auth/auth.module';
import { OnboardingModule } from './modules/onboarding/onboarding.module';
import { UsersModule } from './modules/users/users.module';
import { GamificationModule } from './modules/gamification/gamification.module';
import { LearningModule } from './modules/learning/learning.module';
import { PlantsModule } from './modules/plants/plants.module';
import { VisionModule } from './modules/vision/vision.module';
import { ScansModule } from './modules/scans/scans.module';
import { DiscussionsModule } from './modules/discussions/discussions.module';
import { CommunityModule } from './modules/community/community.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { AdminModule } from './modules/admin/admin.module';
import { ResponseEnvelopeInterceptor } from './common/interceptors/response-envelope.interceptor';
import { IdempotencyInterceptor } from './common/interceptors/idempotency.interceptor';
import { ValidationExceptionFilter } from './common/filters/validation-exception.filter';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { RolesGuard } from './common/guards/roles.guard';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    // Global default matches API_DOCS.md Lampiran B "Umum: 120 permintaan per menit per
    // pengguna". Per-route overrides (auth, upload, scan, discussion, question, reply,
    // vote) are added in Slice 10 via @Throttle() on individual handlers.
    ThrottlerModule.forRoot([
      {
        ttl: Number(process.env.THROTTLE_TTL ?? 60) * 1000,
        limit: Number(process.env.THROTTLE_LIMIT ?? 120),
      },
    ]),
    JwtModule.register({ global: true }),
    ScheduleModule.forRoot(),
    PrismaModule,
    MailerModule,
    StorageModule,
    HealthModule,
    AuthModule,
    OnboardingModule,
    UsersModule,
    GamificationModule,
    LearningModule,
    PlantsModule,
    VisionModule,
    ScansModule,
    DiscussionsModule,
    CommunityModule,
    NotificationsModule,
    AdminModule,
  ],
  providers: [
    // Guard order: JwtAuthGuard populates req.user (or allows @Public()), then
    // RolesGuard checks @Roles() against it, then ThrottlerGuard rate-limits.
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    // Interceptor order matters: bound first = outermost = runs its response
    // transform LAST on the way out. IdempotencyInterceptor must capture the
    // already-enveloped body (so a replayed response is byte-identical to the
    // original), so it is bound before (outside) ResponseEnvelopeInterceptor.
    { provide: APP_INTERCEPTOR, useClass: IdempotencyInterceptor },
    { provide: APP_INTERCEPTOR, useClass: ResponseEnvelopeInterceptor },
    // Filter order matters and does NOT pick the most specific match: when
    // multiple global filters could handle the same exception, Nest runs the
    // LAST one bound. HttpExceptionFilter's `@Catch()` has no args, so it
    // matches everything -- bound after ValidationExceptionFilter, it was
    // silently winning every BadRequestException too, so the field-level
    // `{ email: [...] }` shape from ValidationExceptionFilter never actually
    // reached clients. Broadest filter must be bound FIRST so the more
    // specific one (bound last) wins.
    { provide: APP_FILTER, useClass: HttpExceptionFilter },
    { provide: APP_FILTER, useClass: ValidationExceptionFilter },
  ],
})
export class AppModule {}
