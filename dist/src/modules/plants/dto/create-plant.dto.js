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
exports.CreatePlantDto = void 0;
const openapi = require("@nestjs/swagger");
const swagger_1 = require("@nestjs/swagger");
const client_1 = require("@prisma/client");
const class_validator_1 = require("class-validator");
class CreatePlantDto {
    static _OPENAPI_METADATA_FACTORY() {
        return { commodity: { required: true, type: () => Object }, nickname: { required: true, type: () => String, minLength: 1 }, unitCount: { required: true, type: () => Number, minimum: 1 }, unitType: { required: true, type: () => Object }, plantedAt: { required: true, type: () => String }, variety: { required: false, type: () => String } };
    }
}
exports.CreatePlantDto = CreatePlantDto;
__decorate([
    (0, swagger_1.ApiProperty)({ enum: client_1.Commodity }),
    (0, class_validator_1.IsEnum)(client_1.Commodity),
    __metadata("design:type", String)
], CreatePlantDto.prototype, "commodity", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Cabai Depan Rumah' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(1),
    __metadata("design:type", String)
], CreatePlantDto.prototype, "nickname", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 30 }),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1, { message: 'Jumlah minimal 1.' }),
    __metadata("design:type", Number)
], CreatePlantDto.prototype, "unitCount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: client_1.UnitType }),
    (0, class_validator_1.IsEnum)(client_1.UnitType),
    __metadata("design:type", String)
], CreatePlantDto.prototype, "unitType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2026-06-30' }),
    (0, class_validator_1.IsDateString)({}, { message: 'Tanggal tanam tidak boleh di masa depan.' }),
    __metadata("design:type", String)
], CreatePlantDto.prototype, "plantedAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false, example: 'Rawit Setan' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreatePlantDto.prototype, "variety", void 0);
//# sourceMappingURL=create-plant.dto.js.map