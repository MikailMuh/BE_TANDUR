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
exports.AddRagDocumentDto = void 0;
const openapi = require("@nestjs/swagger");
const swagger_1 = require("@nestjs/swagger");
const client_1 = require("@prisma/client");
const class_validator_1 = require("class-validator");
class AddRagDocumentDto {
    static _OPENAPI_METADATA_FACTORY() {
        return { title: { required: true, type: () => String }, publisher: { required: true, type: () => String }, year: { required: true, type: () => Number }, sourceUrl: { required: true, type: () => String }, commodity: { required: false, type: () => Object }, fileUrl: { required: true, type: () => String } };
    }
}
exports.AddRagDocumentDto = AddRagDocumentDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Pengendalian Antraknosa pada Cabai' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], AddRagDocumentDto.prototype, "title", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'BSIP Jawa Tengah' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], AddRagDocumentDto.prototype, "publisher", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 2024 }),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], AddRagDocumentDto.prototype, "year", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'https://...' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], AddRagDocumentDto.prototype, "sourceUrl", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false, enum: client_1.Commodity }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(client_1.Commodity),
    __metadata("design:type", String)
], AddRagDocumentDto.prototype, "commodity", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'https://cdn.tandur.id/kb/antraknosa.pdf' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], AddRagDocumentDto.prototype, "fileUrl", void 0);
//# sourceMappingURL=add-rag-document.dto.js.map