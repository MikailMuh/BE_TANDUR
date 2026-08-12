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
exports.CompleteOnboardingDto = void 0;
const openapi = require("@nestjs/swagger");
const swagger_1 = require("@nestjs/swagger");
const client_1 = require("@prisma/client");
const class_validator_1 = require("class-validator");
class CompleteOnboardingDto {
    static _OPENAPI_METADATA_FACTORY() {
        return { commodities: { required: true, type: () => [Object] }, hasFarmed: { required: true, type: () => Boolean }, district: { required: false, type: () => String }, province: { required: false, type: () => String } };
    }
}
exports.CompleteOnboardingDto = CompleteOnboardingDto;
__decorate([
    (0, swagger_1.ApiProperty)({ enum: client_1.Commodity, isArray: true, example: ['CABAI', 'TERONG'] }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ArrayMinSize)(1, { message: 'Pilih minimal satu komoditas.' }),
    (0, class_validator_1.IsEnum)(client_1.Commodity, { each: true, message: 'Komoditas tidak dikenal.' }),
    __metadata("design:type", Array)
], CompleteOnboardingDto.prototype, "commodities", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: false }),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CompleteOnboardingDto.prototype, "hasFarmed", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false, example: 'Grobogan' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CompleteOnboardingDto.prototype, "district", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false, example: 'Jawa Tengah' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CompleteOnboardingDto.prototype, "province", void 0);
//# sourceMappingURL=complete-onboarding.dto.js.map