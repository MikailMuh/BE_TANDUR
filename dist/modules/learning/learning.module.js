"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LearningModule = void 0;
const common_1 = require("@nestjs/common");
const gamification_module_1 = require("../gamification/gamification.module");
const learning_controller_1 = require("./learning.controller");
const learning_service_1 = require("./learning.service");
const assessment_service_1 = require("./assessment.service");
let LearningModule = class LearningModule {
};
exports.LearningModule = LearningModule;
exports.LearningModule = LearningModule = __decorate([
    (0, common_1.Module)({
        imports: [gamification_module_1.GamificationModule],
        controllers: [learning_controller_1.LearningController],
        providers: [learning_service_1.LearningService, assessment_service_1.AssessmentService],
    })
], LearningModule);
//# sourceMappingURL=learning.module.js.map