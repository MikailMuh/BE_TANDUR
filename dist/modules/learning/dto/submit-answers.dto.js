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
exports.SubmitFinalTestDto = exports.SubmitQuizDto = exports.SubmitExerciseDto = void 0;
const openapi = require("@nestjs/swagger");
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
class ExerciseAnswerItemDto {
    static _OPENAPI_METADATA_FACTORY() {
        return { exerciseId: { required: true, type: () => String }, answer: { required: true, type: () => String } };
    }
}
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'uuid' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ExerciseAnswerItemDto.prototype, "exerciseId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'A' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ExerciseAnswerItemDto.prototype, "answer", void 0);
class QuestionAnswerItemDto {
    static _OPENAPI_METADATA_FACTORY() {
        return { questionId: { required: true, type: () => String }, answer: { required: true, type: () => String } };
    }
}
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'uuid' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], QuestionAnswerItemDto.prototype, "questionId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'A' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], QuestionAnswerItemDto.prototype, "answer", void 0);
class SubmitExerciseDto {
    static _OPENAPI_METADATA_FACTORY() {
        return { answers: { required: true, type: () => [ExerciseAnswerItemDto] }, durationSeconds: { required: false, type: () => Number, minimum: 0 } };
    }
}
exports.SubmitExerciseDto = SubmitExerciseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ type: [ExerciseAnswerItemDto] }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ArrayMinSize)(1, { message: 'Semua soal wajib dijawab.' }),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => ExerciseAnswerItemDto),
    __metadata("design:type", Array)
], SubmitExerciseDto.prototype, "answers", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false, example: 92 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], SubmitExerciseDto.prototype, "durationSeconds", void 0);
class SubmitQuizDto {
    static _OPENAPI_METADATA_FACTORY() {
        return { answers: { required: true, type: () => [QuestionAnswerItemDto] } };
    }
}
exports.SubmitQuizDto = SubmitQuizDto;
__decorate([
    (0, swagger_1.ApiProperty)({ type: [QuestionAnswerItemDto] }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ArrayMinSize)(1, { message: 'Semua soal wajib dijawab.' }),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => QuestionAnswerItemDto),
    __metadata("design:type", Array)
], SubmitQuizDto.prototype, "answers", void 0);
class SubmitFinalTestDto {
    static _OPENAPI_METADATA_FACTORY() {
        return { attemptId: { required: true, type: () => String }, answers: { required: true, type: () => [QuestionAnswerItemDto] } };
    }
}
exports.SubmitFinalTestDto = SubmitFinalTestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'uuid' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitFinalTestDto.prototype, "attemptId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: [QuestionAnswerItemDto] }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ArrayMinSize)(1, { message: 'Semua soal wajib dijawab.' }),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => QuestionAnswerItemDto),
    __metadata("design:type", Array)
], SubmitFinalTestDto.prototype, "answers", void 0);
//# sourceMappingURL=submit-answers.dto.js.map