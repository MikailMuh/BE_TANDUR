import 'reflect-metadata';
import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { DiscoveryService, NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationError } from 'class-validator';
// compression's types are a CommonJS `export =` module; `allowSyntheticDefaultImports`
// (without `esModuleInterop`) type-checks `import compression from 'compression'` but
// emits no interop wrapper, so `compression()` was undefined at runtime. `import = require`
// is the correct syntax for this module shape under the current tsconfig.
import compression = require('compression');
import helmet from 'helmet';
import { AppModule } from './app.module';
import { PrismaService } from './prisma/prisma.service';
import { IS_PUBLIC_KEY } from './common/decorators/public.decorator';

/** Minimal structural view of an OpenAPI operation -- just the fields patched below. */
interface SwaggerOperation {
  operationId?: string;
  parameters?: unknown[];
  security?: unknown[];
}

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bufferLogs: true,
  });

  const apiPrefix = process.env.API_PREFIX ?? 'api';
  app.setGlobalPrefix(apiPrefix);

  app.use(helmet());
  app.use(compression());
  app.enableCors();

  // exceptionFactory hands raw ValidationError[] to ValidationExceptionFilter
  // (see common/filters) instead of Nest's default flattened string array, so
  // the filter can build the field->messages map API_DOCS.md requires.
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
      exceptionFactory: (errors: ValidationError[]) => new BadRequestException({ message: errors }),
    }),
  );

  const prisma = app.get(PrismaService);
  await prisma.enableShutdownHooks(app);

  if (process.env.NODE_ENV !== 'production') {
    const config = new DocumentBuilder()
      .setTitle('TANDUR API')
      .setDescription(
        'Lihat SourceOfTruth/API_DOCS_NEW.md untuk kontrak lengkap (Ringkasan Perubahan 3.1).',
      )
      .setVersion('3.1')
      .addBearerAuth()
      // Applies the bearer scheme to every operation by default; `@Public()`
      // handlers get it cleared again below.
      .addSecurityRequirements('bearer')
      .build();
    const document = SwaggerModule.createDocument(app, config);

    // Two things no decorator ever declared, patched onto the raw document here
    // rather than repeating them across ~90 handlers in 13 controllers:
    //
    // 1. Bearer auth. `addBearerAuth()` only *defines* the scheme; without a
    //    security requirement referencing it, Swagger's Authorize button
    //    collects a token and then never attaches it, so every protected route
    //    answered 401 from the UI. `addSecurityRequirements('bearer')` above
    //    turns it on globally, and the loop below switches it back off for
    //    handlers marked `@Public()` -- read from the same IS_PUBLIC_KEY
    //    metadata JwtAuthGuard uses, so the docs can't drift from the guard.
    // 2. `Idempotency-Key`. IdempotencyInterceptor requires it on every mutating
    //    request, so without a declared field "Try it out" 400'd every
    //    POST/PATCH/PUT/DELETE with no way to fix it from the UI.
    const publicOperationIds = new Set<string>();
    for (const wrapper of app.get(DiscoveryService).getControllers()) {
      if (!wrapper.instance || !wrapper.metatype) continue;
      const prototype = Object.getPrototypeOf(wrapper.instance) as Record<string, unknown>;
      for (const methodName of Object.getOwnPropertyNames(prototype)) {
        const handler = prototype[methodName];
        if (methodName === 'constructor' || typeof handler !== 'function') continue;
        if (Reflect.getMetadata(IS_PUBLIC_KEY, handler) === true) {
          publicOperationIds.add(`${wrapper.metatype.name}_${methodName}`);
        }
      }
    }

    const mutatingMethods = ['post', 'patch', 'put', 'delete'];
    for (const pathItem of Object.values(document.paths)) {
      const operations = Object.entries(pathItem) as [string, SwaggerOperation][];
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

    SwaggerModule.setup(`${apiPrefix}/docs`, app, document);
  }

  const port = Number(process.env.PORT ?? 3000);
  app.enableCors({
    origin: process.env.ALLOWED_ORIGINS?.split(',') ?? true,
    credentials: true,
  });

  // Fail fast during startup if required AI service environment variables are missing.
  // Misconfiguration should not be masked as upstream network or service downtime.
  const missingAiEnv: string[] = [];
  if (!process.env.AI_SERVICE_BASE_URL) {
    missingAiEnv.push('AI_SERVICE_BASE_URL');
  }
  if (!process.env.AI_SERVICE_SHARED_SECRET) {
    missingAiEnv.push('AI_SERVICE_SHARED_SECRET');
  }
  if (missingAiEnv.length > 0) {
    throw new Error(
      `Missing required environment variable(s): ${missingAiEnv.join(', ')}. Stopping startup to prevent false network failure attribution.`,
    );
  }

  await app.listen(port, '0.0.0.0');
  // eslint-disable-next-line no-console
  console.log(`TANDUR API listening on :${port}/${apiPrefix}`);
}

void bootstrap();
