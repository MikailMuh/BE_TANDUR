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
exports.VisionService = void 0;
const common_1 = require("@nestjs/common");
const crypto_1 = require("crypto");
const prisma_service_1 = require("../../prisma/prisma.service");
const storage_service_1 = require("../../common/storage/storage.service");
const error_codes_1 = require("../../common/constants/error-codes");
let VisionService = class VisionService {
    constructor(prisma, storage) {
        this.prisma = prisma;
        this.storage = storage;
    }
    async getModelManifest(commodity) {
        const model = await this.prisma.visionModel.findFirst({
            where: { commodity },
            orderBy: { releasedAt: 'desc' },
        });
        if (!model) {
            throw new common_1.NotFoundException({
                msg: 'Model untuk komoditas ini belum tersedia.',
                code: error_codes_1.ErrorCode.MODEL_NOT_AVAILABLE,
            });
        }
        return {
            msg: 'Manifest model',
            data: {
                commodity: model.commodity,
                version: model.version,
                fileUrl: model.fileUrl,
                sha256: model.sha256,
                bytes: model.bytes,
                inputSize: model.inputSize,
                inputDtype: model.inputDtype,
                quantization: model.quantization,
                labels: model.labels,
                confidenceThreshold: model.confidenceThreshold,
                healthyConfidenceThreshold: model.healthyConfidenceThreshold,
                releasedAt: model.releasedAt,
            },
        };
    }
    async createSignedUploadUrl(userId, dto) {
        const path = `${dto.purpose.toLowerCase()}/${userId}/${(0, crypto_1.randomUUID)()}`;
        const { uploadUrl } = await this.storage.createSignedUploadUrl(path);
        return {
            msg: 'URL unggah dibuat',
            data: { uploadUrl, fileUrl: this.storage.publicUrl(path), expiresIn: 3600 },
        };
    }
    classifyFallback() {
        throw new common_1.ServiceUnavailableException({
            msg: 'Klasifikasi di server belum tersedia. Coba ulangi pemindaian di perangkat.',
            code: error_codes_1.ErrorCode.VISION_FALLBACK_UNAVAILABLE,
        });
    }
};
exports.VisionService = VisionService;
exports.VisionService = VisionService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        storage_service_1.StorageService])
], VisionService);
//# sourceMappingURL=vision.service.js.map