"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminModule = void 0;
const common_1 = require("@nestjs/common");
const admin_controller_1 = require("./admin.controller");
const admin_content_service_1 = require("./admin-content.service");
const admin_moderation_service_1 = require("./admin-moderation.service");
const admin_vision_service_1 = require("./admin-vision.service");
const admin_rag_service_1 = require("./admin-rag.service");
const admin_llm_service_1 = require("./admin-llm.service");
const admin_metrics_service_1 = require("./admin-metrics.service");
let AdminModule = class AdminModule {
};
exports.AdminModule = AdminModule;
exports.AdminModule = AdminModule = __decorate([
    (0, common_1.Module)({
        controllers: [admin_controller_1.AdminController],
        providers: [
            admin_content_service_1.AdminContentService,
            admin_moderation_service_1.AdminModerationService,
            admin_vision_service_1.AdminVisionService,
            admin_rag_service_1.AdminRagService,
            admin_llm_service_1.AdminLlmService,
            admin_metrics_service_1.AdminMetricsService,
        ],
    })
], AdminModule);
//# sourceMappingURL=admin.module.js.map