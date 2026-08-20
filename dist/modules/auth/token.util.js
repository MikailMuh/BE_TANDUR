"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PASSWORD_RESET_TTL_MS = exports.REFRESH_TOKEN_TTL_MS = exports.ACCESS_TOKEN_TTL_SECONDS = void 0;
exports.generateOpaqueToken = generateOpaqueToken;
exports.hashToken = hashToken;
exports.msFromNow = msFromNow;
const crypto_1 = require("crypto");
function generateOpaqueToken() {
    return (0, crypto_1.randomBytes)(48).toString('base64url');
}
function hashToken(token) {
    return (0, crypto_1.createHash)('sha256').update(token).digest('hex');
}
function msFromNow(ms) {
    return new Date(Date.now() + ms);
}
exports.ACCESS_TOKEN_TTL_SECONDS = 3600;
exports.REFRESH_TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000;
exports.PASSWORD_RESET_TTL_MS = 60 * 60 * 1000;
//# sourceMappingURL=token.util.js.map