"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RATE_LIMITS = void 0;
exports.RATE_LIMITS = {
    AUTH: { limit: 10, ttl: 60_000 },
    UPLOAD: { limit: 30, ttl: 60 * 60_000 },
    CREATE_QUESTION: { limit: 5, ttl: 60 * 60_000 },
    CREATE_REPLY: { limit: 20, ttl: 60 * 60_000 },
    VOTE: { limit: 100, ttl: 60 * 60_000 },
};
//# sourceMappingURL=rate-limits.js.map