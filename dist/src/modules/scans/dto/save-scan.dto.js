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
exports.SaveScanDto = void 0;
const openapi = require("@nestjs/swagger");
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
class PredictionDto {
    static _OPENAPI_METADATA_FACTORY() {
        return { label: { required: true, type: () => String }, confidence: { required: true, type: () => Number, minimum: 0, maximum: 1 } };
    }
}
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'VIRUS_KUNING_KERITING' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PredictionDto.prototype, "label", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 0.72 }),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(1),
    __metadata("design:type", Number)
], PredictionDto.prototype, "confidence", void 0);
class SaveScanDto {
    static _OPENAPI_METADATA_FACTORY() {
        return { plantId: { required: true, type: () => String }, imageUrl: { required: true, type: () => String }, modelVersion: { required: false, type: () => String }, inferenceMs: { required: false, type: () => Number }, predictions: { required: true, type: () => [PredictionDto] }, capturedAt: { required: true, type: () => String } };
    }
}
exports.SaveScanDto = SaveScanDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'uuid' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SaveScanDto.prototype, "plantId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'https://cdn.tandur.id/scan/abc.webp' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SaveScanDto.prototype, "imageUrl", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false, example: '1.3.0' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SaveScanDto.prototype, "modelVersion", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false, example: 840 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], SaveScanDto.prototype, "inferenceMs", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: [PredictionDto] }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ArrayMinSize)(1, { message: 'Minimal satu prediksi wajib dikirim.' }),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => PredictionDto),
    __metadata("design:type", Array)
], SaveScanDto.prototype, "predictions", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2026-08-11T06:12:00Z' }),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], SaveScanDto.prototype, "capturedAt", void 0);
//# sourceMappingURL=save-scan.dto.js.map