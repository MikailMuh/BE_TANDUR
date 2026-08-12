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
exports.CreateQuestionDto = void 0;
const openapi = require("@nestjs/swagger");
const swagger_1 = require("@nestjs/swagger");
const client_1 = require("@prisma/client");
const class_validator_1 = require("class-validator");
class CreateQuestionDto {
    static _OPENAPI_METADATA_FACTORY() {
        return { title: { required: true, type: () => String, minLength: 10 }, body: { required: true, type: () => String, minLength: 1 }, commodity: { required: true, type: () => Object }, tags: { required: false, type: () => [String] }, photos: { required: false, type: () => [String] }, fromScanId: { required: false, type: () => String } };
    }
}
exports.CreateQuestionDto = CreateQuestionDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Daun cabai keriting tapi tidak ada kutunya, kenapa?' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(10, { message: 'Judul minimal 10 karakter.' }),
    __metadata("design:type", String)
], CreateQuestionDto.prototype, "title", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Cabai saya HST 30, daun mudanya keriting ke atas.' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(1),
    __metadata("design:type", String)
], CreateQuestionDto.prototype, "body", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: client_1.Commodity }),
    (0, class_validator_1.IsEnum)(client_1.Commodity),
    __metadata("design:type", String)
], CreateQuestionDto.prototype, "commodity", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false, type: [String], example: ['hama', 'daun'] }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ArrayMaxSize)(3, { message: 'Maksimal 3 label.' }),
    __metadata("design:type", Array)
], CreateQuestionDto.prototype, "tags", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false, type: [String] }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ArrayMaxSize)(4, { message: 'Maksimal 4 foto.' }),
    __metadata("design:type", Array)
], CreateQuestionDto.prototype, "photos", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false, example: 'uuid' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateQuestionDto.prototype, "fromScanId", void 0);
//# sourceMappingURL=create-question.dto.js.map