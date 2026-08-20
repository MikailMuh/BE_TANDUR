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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LearningController = void 0;
const openapi = require("@nestjs/swagger");
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const client_1 = require("@prisma/client");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const learning_service_1 = require("./learning.service");
const assessment_service_1 = require("./assessment.service");
const complete_lesson_dto_1 = require("./dto/complete-lesson.dto");
const save_video_position_dto_1 = require("./dto/save-video-position.dto");
const submit_answers_dto_1 = require("./dto/submit-answers.dto");
let LearningController = class LearningController {
    constructor(learning, assessment) {
        this.learning = learning;
        this.assessment = assessment;
    }
    getMap(user, commodity) {
        return this.learning.getMap(user.userId, commodity);
    }
    getLevel(user, id) {
        return this.learning.getLevelDetail(user.userId, id);
    }
    getUnitLessons(user, id) {
        return this.learning.getUnitLessons(user.userId, id);
    }
    getUnitBundle(id) {
        return this.learning.getUnitBundle(id);
    }
    getLesson(user, id) {
        return this.learning.getLesson(user.userId, id);
    }
    savePosition(user, id, dto) {
        return this.learning.saveVideoPosition(user.userId, id, dto.positionSeconds);
    }
    completeLesson(user, id, dto) {
        return this.learning.completeLesson(user.userId, id, dto);
    }
    getExercise(lessonId) {
        return this.assessment.getExercise(lessonId);
    }
    submitExercise(user, lessonId, dto) {
        return this.assessment.submitExercise(user.userId, lessonId, dto);
    }
    getQuiz(user, id) {
        return this.assessment.getUnitQuiz(user.userId, id);
    }
    submitQuiz(user, id, dto) {
        return this.assessment.submitUnitQuiz(user.userId, id, dto);
    }
    startFinalTest(user, id) {
        return this.assessment.startFinalTest(user.userId, id);
    }
    submitFinalTest(user, id, dto) {
        return this.assessment.submitFinalTest(user.userId, id, dto);
    }
};
exports.LearningController = LearningController;
__decorate([
    (0, common_1.Get)('map'),
    (0, swagger_1.ApiQuery)({ name: 'commodity', enum: client_1.Commodity }),
    openapi.ApiResponse({ status: 200 }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('commodity')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], LearningController.prototype, "getMap", null);
__decorate([
    (0, common_1.Get)('levels/:id'),
    openapi.ApiResponse({ status: 200 }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], LearningController.prototype, "getLevel", null);
__decorate([
    (0, common_1.Get)('units/:id/lessons'),
    openapi.ApiResponse({ status: 200 }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], LearningController.prototype, "getUnitLessons", null);
__decorate([
    (0, common_1.Get)('units/:id/bundle'),
    openapi.ApiResponse({ status: 200 }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], LearningController.prototype, "getUnitBundle", null);
__decorate([
    (0, common_1.Get)('lessons/:id'),
    openapi.ApiResponse({ status: 200, type: Object }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], LearningController.prototype, "getLesson", null);
__decorate([
    (0, common_1.Post)('lessons/:id/position'),
    openapi.ApiResponse({ status: 201 }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, save_video_position_dto_1.SaveVideoPositionDto]),
    __metadata("design:returntype", void 0)
], LearningController.prototype, "savePosition", null);
__decorate([
    (0, common_1.Post)('lessons/:id/complete'),
    openapi.ApiResponse({ status: 201 }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, complete_lesson_dto_1.CompleteLessonDto]),
    __metadata("design:returntype", void 0)
], LearningController.prototype, "completeLesson", null);
__decorate([
    (0, common_1.Get)('exercises/:lessonId'),
    openapi.ApiResponse({ status: 200 }),
    __param(0, (0, common_1.Param)('lessonId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], LearningController.prototype, "getExercise", null);
__decorate([
    (0, common_1.Post)('exercises/:lessonId/submit'),
    openapi.ApiResponse({ status: 201 }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('lessonId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, submit_answers_dto_1.SubmitExerciseDto]),
    __metadata("design:returntype", void 0)
], LearningController.prototype, "submitExercise", null);
__decorate([
    (0, common_1.Get)('quizzes/:id'),
    openapi.ApiResponse({ status: 200 }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], LearningController.prototype, "getQuiz", null);
__decorate([
    (0, common_1.Post)('quizzes/:id/submit'),
    openapi.ApiResponse({ status: 201, type: Object }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, submit_answers_dto_1.SubmitQuizDto]),
    __metadata("design:returntype", void 0)
], LearningController.prototype, "submitQuiz", null);
__decorate([
    (0, common_1.Post)('final-tests/:id/start'),
    openapi.ApiResponse({ status: 201 }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], LearningController.prototype, "startFinalTest", null);
__decorate([
    (0, common_1.Post)('final-tests/:id/submit'),
    openapi.ApiResponse({ status: 201, type: Object }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, submit_answers_dto_1.SubmitFinalTestDto]),
    __metadata("design:returntype", void 0)
], LearningController.prototype, "submitFinalTest", null);
exports.LearningController = LearningController = __decorate([
    (0, swagger_1.ApiTags)('learning'),
    (0, common_1.Controller)('learning'),
    __metadata("design:paramtypes", [learning_service_1.LearningService,
        assessment_service_1.AssessmentService])
], LearningController);
//# sourceMappingURL=learning.controller.js.map