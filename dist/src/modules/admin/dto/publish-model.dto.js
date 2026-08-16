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
exports.PublishModelDto = void 0;
const openapi = require("@nestjs/swagger");
const swagger_1 = require("@nestjs/swagger");
const client_1 = require("@prisma/client");
const class_validator_1 = require("class-validator");
class PublishModelDto {
    static _OPENAPI_METADATA_FACTORY() {
        return { commodity: { required: true, type: () => Object }, version: { required: true, type: () => String }, fileUrl: { required: true, type: () => String }, sha256: { required: true, type: () => String }, labels: { required: true, type: () => [String] }, confidenceThreshold: { required: false, type: () => Number, minimum: 0, maximum: 1 }, healthyConfidenceThreshold: { required: false, type: () => Number, minimum: 0, maximum: 1 }, inputDtype: { required: false, type: () => String }, fieldTestAccuracy: { required: false, type: () => Number, minimum: 0, maximum: 1 }, note: { required: false, type: () => String }, bytes: { required: false, type: () => Number } };
    }
}
exports.PublishModelDto = PublishModelDto;
__decorate([
    (0, swagger_1.ApiProperty)({ enum: client_1.Commodity }),
    (0, class_validator_1.IsEnum)(client_1.Commodity),
    __metadata("design:type", String)
], PublishModelDto.prototype, "commodity", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '1.4.0' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PublishModelDto.prototype, "version", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'https://cdn.tandur.id/ml/cabai_v140_fp16.tflite' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PublishModelDto.prototype, "fileUrl", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '7a1b...' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PublishModelDto.prototype, "sha256", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: [String] }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ArrayMinSize)(1),
    __metadata("design:type", Array)
], PublishModelDto.prototype, "labels", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false, example: 0.7 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(1),
    __metadata("design:type", Number)
], PublishModelDto.prototype, "confidenceThreshold", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false, example: 0.85, description: 'Ambang khusus vonis SEHAT (v3.1).' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(1),
    __metadata("design:type", Number)
], PublishModelDto.prototype, "healthyConfidenceThreshold", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false, example: 'float32' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PublishModelDto.prototype, "inputDtype", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false, example: 0.83 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(1),
    __metadata("design:type", Number)
], PublishModelDto.prototype, "fieldTestAccuracy", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PublishModelDto.prototype, "note", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false, example: 5980000 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], PublishModelDto.prototype, "bytes", void 0);
//# sourceMappingURL=publish-model.dto.js.map