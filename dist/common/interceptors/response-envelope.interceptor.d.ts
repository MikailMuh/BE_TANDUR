import { CallHandler, ExecutionContext, NestInterceptor } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { Envelope } from '../dto/envelope.dto';
export declare class ResponseEnvelopeInterceptor<T> implements NestInterceptor<T, Envelope<T>> {
    private readonly reflector;
    constructor(reflector: Reflector);
    intercept(context: ExecutionContext, next: CallHandler): Observable<Envelope<T>>;
}
