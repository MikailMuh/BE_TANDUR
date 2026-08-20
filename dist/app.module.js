"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const core_1 = require("@nestjs/core");
const jwt_1 = require("@nestjs/jwt");
const throttler_1 = require("@nestjs/throttler");
const schedule_1 = require("@nestjs/schedule");
const prisma_module_1 = require("./prisma/prisma.module");
const mailer_module_1 = require("./common/mailer/mailer.module");
const storage_module_1 = require("./common/storage/storage.module");
const health_module_1 = require("./modules/health/health.module");
const auth_module_1 = require("./modules/auth/auth.module");
const onboarding_module_1 = require("./modules/onboarding/onboarding.module");
const users_module_1 = require("./modules/users/users.module");
const gamification_module_1 = require("./modules/gamification/gamification.module");
const learning_module_1 = require("./modules/learning/learning.module");
const plants_module_1 = require("./modules/plants/plants.module");
const vision_module_1 = require("./modules/vision/vision.module");
const scans_module_1 = require("./modules/scans/scans.module");
const discussions_module_1 = require("./modules/discussions/discussions.module");
const community_module_1 = require("./modules/community/community.module");
const notifications_module_1 = require("./modules/notifications/notifications.module");
const admin_module_1 = require("./modules/admin/admin.module");
const response_envelope_interceptor_1 = require("./common/interceptors/response-envelope.interceptor");
const idempotency_interceptor_1 = require("./common/interceptors/idempotency.interceptor");
const validation_exception_filter_1 = require("./common/filters/validation-exception.filter");
const http_exception_filter_1 = require("./common/filters/http-exception.filter");
const jwt_auth_guard_1 = require("./common/guards/jwt-auth.guard");
const roles_guard_1 = require("./common/guards/roles.guard");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({ isGlobal: true }),
            throttler_1.ThrottlerModule.forRoot([
                {
                    ttl: Number(process.env.THROTTLE_TTL ?? 60) * 1000,
                    limit: Number(process.env.THROTTLE_LIMIT ?? 120),
                },
            ]),
            jwt_1.JwtModule.register({ global: true }),
            schedule_1.ScheduleModule.forRoot(),
            prisma_module_1.PrismaModule,
            mailer_module_1.MailerModule,
            storage_module_1.StorageModule,
            health_module_1.HealthModule,
            auth_module_1.AuthModule,
            onboarding_module_1.OnboardingModule,
            users_module_1.UsersModule,
            gamification_module_1.GamificationModule,
            learning_module_1.LearningModule,
            plants_module_1.PlantsModule,
            vision_module_1.VisionModule,
            scans_module_1.ScansModule,
            discussions_module_1.DiscussionsModule,
            community_module_1.CommunityModule,
            notifications_module_1.NotificationsModule,
            admin_module_1.AdminModule,
        ],
        providers: [
            { provide: core_1.APP_GUARD, useClass: jwt_auth_guard_1.JwtAuthGuard },
            { provide: core_1.APP_GUARD, useClass: roles_guard_1.RolesGuard },
            { provide: core_1.APP_GUARD, useClass: throttler_1.ThrottlerGuard },
            { provide: core_1.APP_INTERCEPTOR, useClass: idempotency_interceptor_1.IdempotencyInterceptor },
            { provide: core_1.APP_INTERCEPTOR, useClass: response_envelope_interceptor_1.ResponseEnvelopeInterceptor },
            { provide: core_1.APP_FILTER, useClass: http_exception_filter_1.HttpExceptionFilter },
            { provide: core_1.APP_FILTER, useClass: validation_exception_filter_1.ValidationExceptionFilter },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map