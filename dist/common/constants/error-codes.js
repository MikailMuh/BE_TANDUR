"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ErrorCode = void 0;
var ErrorCode;
(function (ErrorCode) {
    ErrorCode["AUTH_TOKEN_EXPIRED"] = "AUTH_TOKEN_EXPIRED";
    ErrorCode["AUTH_REFRESH_INVALID"] = "AUTH_REFRESH_INVALID";
    ErrorCode["IDEMPOTENCY_IN_PROGRESS"] = "IDEMPOTENCY_IN_PROGRESS";
    ErrorCode["QUOTA_EXCEEDED"] = "QUOTA_EXCEEDED";
    ErrorCode["MODEL_NOT_AVAILABLE"] = "MODEL_NOT_AVAILABLE";
    ErrorCode["MODEL_CHECKSUM_MISMATCH"] = "MODEL_CHECKSUM_MISMATCH";
    ErrorCode["VISION_FALLBACK_UNAVAILABLE"] = "VISION_FALLBACK_UNAVAILABLE";
    ErrorCode["ALL_PROVIDERS_FAILED"] = "ALL_PROVIDERS_FAILED";
    ErrorCode["CONTENT_LOCKED"] = "CONTENT_LOCKED";
    ErrorCode["NO_LIVES_LEFT"] = "NO_LIVES_LEFT";
    ErrorCode["DEPTH_LIMIT_REACHED"] = "DEPTH_LIMIT_REACHED";
    ErrorCode["SELF_VOTE_FORBIDDEN"] = "SELF_VOTE_FORBIDDEN";
})(ErrorCode || (exports.ErrorCode = ErrorCode = {}));
//# sourceMappingURL=error-codes.js.map