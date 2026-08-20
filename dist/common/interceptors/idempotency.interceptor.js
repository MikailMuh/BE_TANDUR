"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.IdempotencyInterceptor = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const rxjs_1 = require("rxjs");
const operators_1 = require("rxjs/operators");
const prisma_service_1 = require("../../prisma/prisma.service");
const error_codes_1 = require("../constants/error-codes");
const raw_response_decorator_1 = require("../decorators/raw-response.decorator");
const IDEMPOTENCY_TTL_HOURS = 24;
const UUID_V4_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
let IdempotencyInterceptor = class IdempotencyInterceptor {
    constructor(prisma, reflector) {
        this.prisma = prisma;
        this.reflector = reflector;
    }
    intercept(context, next) {
        const isRaw = this.reflector.getAllAndOverride(raw_response_decorator_1.RAW_RESPONSE_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);
        if (isRaw)
            return next.handle();
        const req = context.switchToHttp().getRequest();
        const res = context.switchToHttp().getResponse();
        const mutating = ['POST', 'PATCH', 'PUT', 'DELETE'].includes(req.method);
        if (!mutating)
            return next.handle();
        const key = req.header('Idempotency-Key');
        if (!key || !UUID_V4_RE.test(key)) {
            throw new common_1.BadRequestException({
                msg: { idempotencyKey: ['Header Idempotency-Key wajib berupa UUID v4.'] },
            });
        }
        return (0, rxjs_1.from)(this.prisma.idempotencyRecord.findUnique({ where: { key } })).pipe((0, operators_1.switchMap)((existing) => {
            if (existing) {
                if (existing.responseStatus === 0) {
                    throw new common_1.ConflictException({
                        msg: 'Permintaan dengan kunci ini sedang diproses.',
                        code: error_codes_1.ErrorCode.IDEMPOTENCY_IN_PROGRESS,
                    });
                }
                res.status(existing.responseStatus);
                return (0, rxjs_1.of)(existing.responseBody);
            }
            const userId = req.user?.userId;
            const claim = this.prisma.idempotencyRecord.create({
                data: {
                    key,
                    userId,
                    method: req.method,
                    path: req.originalUrl,
                    responseStatus: 0,
                    responseBody: {},
                    expiresAt: new Date(Date.now() + IDEMPOTENCY_TTL_HOURS * 60 * 60 * 1000),
                },
            });
            return (0, rxjs_1.from)(claim).pipe((0, operators_1.switchMap)(() => next.handle().pipe((0, operators_1.tap)({
                next: async (body) => {
                    await this.prisma.idempotencyRecord.update({
                        where: { key },
                        data: { responseStatus: res.statusCode || 200, responseBody: body },
                    });
                },
                error: async () => {
                    await this.prisma.idempotencyRecord
                        .delete({ where: { key } })
                        .catch(() => undefined);
                },
            }))));
        }));
    }
};
exports.IdempotencyInterceptor = IdempotencyInterceptor;
exports.IdempotencyInterceptor = IdempotencyInterceptor = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        core_1.Reflector])
], IdempotencyInterceptor);
//# sourceMappingURL=idempotency.interceptor.js.map