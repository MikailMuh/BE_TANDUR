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
exports.SignedUrlDto = void 0;
const openapi = require("@nestjs/swagger");
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
class SignedUrlDto {
    static _OPENAPI_METADATA_FACTORY() {
        return { purpose: { required: true, type: () => Object, enum: ['SCAN', 'AVATAR', 'COMMUNITY'] }, contentType: { required: true, type: () => String }, sizeBytes: { required: true, type: () => Number, minimum: 1, maximum: MAX_UPLOAD_BYTES } };
    }
}
exports.SignedUrlDto = SignedUrlDto;
__decorate([
    (0, swagger_1.ApiProperty)({ enum: ['SCAN', 'AVATAR', 'COMMUNITY'], example: 'SCAN' }),
    (0, class_validator_1.IsIn)(['SCAN', 'AVATAR', 'COMMUNITY']),
    __metadata("design:type", String)
], SignedUrlDto.prototype, "purpose", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'image/webp' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SignedUrlDto.prototype, "contentType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 186420 }),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(MAX_UPLOAD_BYTES, { message: 'Ukuran file maksimal 5 MB.' }),
    __metadata("design:type", Number)
], SignedUrlDto.prototype, "sizeBytes", void 0);
//# sourceMappingURL=signed-url.dto.js.map