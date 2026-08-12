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
exports.ReportContentDto = void 0;
const openapi = require("@nestjs/swagger");
const swagger_1 = require("@nestjs/swagger");
const client_1 = require("@prisma/client");
const class_validator_1 = require("class-validator");
class ReportContentDto {
    static _OPENAPI_METADATA_FACTORY() {
        return { targetType: { required: true, type: () => Object }, targetId: { required: true, type: () => String }, reason: { required: true, type: () => Object }, note: { required: false, type: () => String } };
    }
}
exports.ReportContentDto = ReportContentDto;
__decorate([
    (0, swagger_1.ApiProperty)({ enum: client_1.ReportTargetType }),
    (0, class_validator_1.IsEnum)(client_1.ReportTargetType),
    __metadata("design:type", String)
], ReportContentDto.prototype, "targetType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'uuid' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ReportContentDto.prototype, "targetId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: client_1.ReportReason }),
    (0, class_validator_1.IsEnum)(client_1.ReportReason),
    __metadata("design:type", String)
], ReportContentDto.prototype, "reason", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ReportContentDto.prototype, "note", void 0);
//# sourceMappingURL=report-content.dto.js.map