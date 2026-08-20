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
exports.EndPlantDto = void 0;
const openapi = require("@nestjs/swagger");
const swagger_1 = require("@nestjs/swagger");
const client_1 = require("@prisma/client");
const class_validator_1 = require("class-validator");
class EndPlantDto {
    static _OPENAPI_METADATA_FACTORY() {
        return { status: { required: true, type: () => Object }, note: { required: false, type: () => String }, endedAt: { required: true, type: () => String } };
    }
}
exports.EndPlantDto = EndPlantDto;
__decorate([
    (0, swagger_1.ApiProperty)({ enum: client_1.PlantStatus, example: 'HARVESTED' }),
    (0, class_validator_1.IsEnum)(client_1.PlantStatus),
    __metadata("design:type", String)
], EndPlantDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false, example: 'Panen 3,2 kg total' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], EndPlantDto.prototype, "note", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2026-09-28' }),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], EndPlantDto.prototype, "endedAt", void 0);
//# sourceMappingURL=end-plant.dto.js.map