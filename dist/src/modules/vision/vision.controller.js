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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.VisionController = void 0;
const openapi = require("@nestjs/swagger");
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const throttler_1 = require("@nestjs/throttler");
const client_1 = require("@prisma/client");
const rate_limits_1 = require("../../common/constants/rate-limits");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const vision_service_1 = require("./vision.service");
const signed_url_dto_1 = require("./dto/signed-url.dto");
const classify_dto_1 = require("./dto/classify.dto");
let VisionController = class VisionController {
    constructor(vision) {
        this.vision = vision;
    }
    getModel(commodity) {
        return this.vision.getModelManifest(commodity);
    }
    createSignedUrl(user, dto) {
        return this.vision.createSignedUploadUrl(user.userId, dto);
    }
    classify(user, dto) {
        return this.vision.classifyFallback(user.userId, dto);
    }
};
exports.VisionController = VisionController;
__decorate([
    (0, common_1.Get)('vision/model'),
    (0, swagger_1.ApiQuery)({ name: 'commodity', enum: client_1.Commodity }),
    openapi.ApiResponse({ status: 200 }),
    __param(0, (0, common_1.Query)('commodity')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], VisionController.prototype, "getModel", null);
__decorate([
    (0, common_1.Post)('uploads/signed-url'),
    (0, throttler_1.Throttle)({ default: rate_limits_1.RATE_LIMITS.UPLOAD }),
    openapi.ApiResponse({ status: 201 }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, signed_url_dto_1.SignedUrlDto]),
    __metadata("design:returntype", void 0)
], VisionController.prototype, "createSignedUrl", null);
__decorate([
    (0, common_1.Post)('vision/classify'),
    (0, common_1.HttpCode)(202),
    openapi.ApiResponse({ status: 202 }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, classify_dto_1.ClassifyDto]),
    __metadata("design:returntype", void 0)
], VisionController.prototype, "classify", null);
exports.VisionController = VisionController = __decorate([
    (0, swagger_1.ApiTags)('vision'),
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [vision_service_1.VisionService])
], VisionController);
//# sourceMappingURL=vision.controller.js.map