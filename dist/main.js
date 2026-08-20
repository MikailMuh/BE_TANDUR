"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("reflect-metadata");
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const swagger_1 = require("@nestjs/swagger");
const compression = require("compression");
const helmet_1 = require("helmet");
const app_module_1 = require("./app.module");
const prisma_service_1 = require("./prisma/prisma.service");
const public_decorator_1 = require("./common/decorators/public.decorator");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule, {
        bufferLogs: true,
    });
    const apiPrefix = process.env.API_PREFIX ?? 'api';
    app.setGlobalPrefix(apiPrefix);
    app.use((0, helmet_1.default)());
    app.use(compression());
    app.enableCors();
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
        exceptionFactory: (errors) => new common_1.BadRequestException({ message: errors }),
    }));
    const prisma = app.get(prisma_service_1.PrismaService);
    await prisma.enableShutdownHooks(app);
    if (process.env.NODE_ENV !== 'production') {
        const config = new swagger_1.DocumentBuilder()
            .setTitle('TANDUR API')
            .setDescription('Lihat SourceOfTruth/API_DOCS_NEW.md untuk kontrak lengkap (Ringkasan Perubahan 3.1).')
            .setVersion('3.1')
            .addBearerAuth()
            .addSecurityRequirements('bearer')
            .build();
        const document = swagger_1.SwaggerModule.createDocument(app, config);
        const publicOperationIds = new Set();
        for (const wrapper of app.get(core_1.DiscoveryService).getControllers()) {
            if (!wrapper.instance || !wrapper.metatype)
                continue;
            const prototype = Object.getPrototypeOf(wrapper.instance);
            for (const methodName of Object.getOwnPropertyNames(prototype)) {
                const handler = prototype[methodName];
                if (methodName === 'constructor' || typeof handler !== 'function')
                    continue;
                if (Reflect.getMetadata(public_decorator_1.IS_PUBLIC_KEY, handler) === true) {
                    publicOperationIds.add(`${wrapper.metatype.name}_${methodName}`);
                }
            }
        }
        const mutatingMethods = ['post', 'patch', 'put', 'delete'];
        for (const pathItem of Object.values(document.paths)) {
            const operations = Object.entries(pathItem);
            for (const [method, operation] of operations) {
                if (operation.operationId && publicOperationIds.has(operation.operationId)) {
                    operation.security = [];
                }
                if (mutatingMethods.includes(method)) {
                    operation.parameters = [
                        ...(operation.parameters ?? []),
                        {
                            name: 'Idempotency-Key',
                            in: 'header',
                            required: true,
                            description: 'UUID v4. Wajib di semua POST/PATCH/PUT/DELETE (Konvensi, API_DOCS.md).',
                            schema: { type: 'string', example: '11111111-1111-4111-8111-111111111111' },
                        },
                    ];
                }
            }
        }
        swagger_1.SwaggerModule.setup(`${apiPrefix}/docs`, app, document);
    }
    const port = Number(process.env.PORT ?? 3000);
    app.enableCors({
        origin: process.env.ALLOWED_ORIGINS?.split(',') ?? true,
        credentials: true,
    });
    await app.listen(port, '0.0.0.0');
    console.log(`TANDUR API listening on :${port}/${apiPrefix}`);
}
void bootstrap();
//# sourceMappingURL=main.js.map