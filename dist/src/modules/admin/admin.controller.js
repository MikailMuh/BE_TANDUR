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
exports.AdminController = void 0;
const openapi = require("@nestjs/swagger");
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const client_1 = require("@prisma/client");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const admin_content_service_1 = require("./admin-content.service");
const admin_moderation_service_1 = require("./admin-moderation.service");
const admin_vision_service_1 = require("./admin-vision.service");
const admin_rag_service_1 = require("./admin-rag.service");
const admin_llm_service_1 = require("./admin-llm.service");
const admin_metrics_service_1 = require("./admin-metrics.service");
const publish_content_dto_1 = require("./dto/publish-content.dto");
const resolve_report_dto_1 = require("./dto/resolve-report.dto");
const resolve_scan_flag_dto_1 = require("./dto/resolve-scan-flag.dto");
const publish_model_dto_1 = require("./dto/publish-model.dto");
const add_rag_document_dto_1 = require("./dto/add-rag-document.dto");
const update_llm_provider_dto_1 = require("./dto/update-llm-provider.dto");
let AdminController = class AdminController {
    constructor(content, moderation, vision, rag, llm, metrics) {
        this.content = content;
        this.moderation = moderation;
        this.vision = vision;
        this.rag = rag;
        this.llm = llm;
        this.metrics = metrics;
    }
    contentQueue(status, type) {
        return this.content.getQueue(status, type);
    }
    publishContent(id, dto) {
        return this.content.publish(id, dto);
    }
    reportsQueue(status) {
        return this.moderation.getReportsQueue(status);
    }
    resolveReport(id, dto) {
        return this.moderation.resolveReport(id, dto);
    }
    scanFlagsQueue(status, commodity) {
        return this.moderation.getScanFlagsQueue(status, commodity);
    }
    resolveScanFlag(id, dto) {
        return this.moderation.resolveScanFlag(id, dto);
    }
    visionMetrics(commodity, from, to) {
        return this.vision.getMetrics(commodity, from, to);
    }
    publishModel(dto) {
        return this.vision.publishModel(dto);
    }
    ragDocuments(commodity) {
        return this.rag.list(commodity);
    }
    addRagDocument(dto) {
        return this.rag.add(dto);
    }
    removeRagDocument(id) {
        return this.rag.remove(id);
    }
    llmUsage(from, to) {
        return this.llm.getUsage(from, to);
    }
    updateLlmProvider(id, dto) {
        return this.llm.updateProvider(id, dto);
    }
    platformMetrics(from, to) {
        return this.metrics.getPlatformMetrics(from, to);
    }
};
exports.AdminController = AdminController;
__decorate([
    (0, common_1.Get)('content'),
    (0, swagger_1.ApiQuery)({ name: 'status', enum: client_1.ContentStatus, required: false }),
    (0, swagger_1.ApiQuery)({ name: 'type', enum: client_1.ContentType, required: false }),
    openapi.ApiResponse({ status: 200 }),
    __param(0, (0, common_1.Query)('status')),
    __param(1, (0, common_1.Query)('type')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "contentQueue", null);
__decorate([
    (0, common_1.Post)('content/:id/publish'),
    openapi.ApiResponse({ status: 201 }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, publish_content_dto_1.PublishContentDto]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "publishContent", null);
__decorate([
    (0, common_1.Get)('reports'),
    (0, swagger_1.ApiQuery)({ name: 'status', enum: client_1.ReportStatus, required: false }),
    openapi.ApiResponse({ status: 200 }),
    __param(0, (0, common_1.Query)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "reportsQueue", null);
__decorate([
    (0, common_1.Post)('reports/:id/resolve'),
    openapi.ApiResponse({ status: 201 }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, resolve_report_dto_1.ResolveReportDto]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "resolveReport", null);
__decorate([
    (0, common_1.Get)('scan-flags'),
    (0, swagger_1.ApiQuery)({ name: 'status', enum: client_1.ScanFlagStatus, required: false }),
    (0, swagger_1.ApiQuery)({ name: 'commodity', enum: client_1.Commodity, required: false }),
    openapi.ApiResponse({ status: 200 }),
    __param(0, (0, common_1.Query)('status')),
    __param(1, (0, common_1.Query)('commodity')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "scanFlagsQueue", null);
__decorate([
    (0, common_1.Post)('scan-flags/:id/resolve'),
    openapi.ApiResponse({ status: 201 }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, resolve_scan_flag_dto_1.ResolveScanFlagDto]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "resolveScanFlag", null);
__decorate([
    (0, common_1.Get)('vision/metrics'),
    (0, swagger_1.ApiQuery)({ name: 'commodity', enum: client_1.Commodity }),
    openapi.ApiResponse({ status: 200 }),
    __param(0, (0, common_1.Query)('commodity')),
    __param(1, (0, common_1.Query)('from')),
    __param(2, (0, common_1.Query)('to')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "visionMetrics", null);
__decorate([
    (0, common_1.Post)('vision/model'),
    openapi.ApiResponse({ status: 201 }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [publish_model_dto_1.PublishModelDto]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "publishModel", null);
__decorate([
    (0, common_1.Get)('rag/documents'),
    (0, swagger_1.ApiQuery)({ name: 'commodity', enum: client_1.Commodity, required: false }),
    openapi.ApiResponse({ status: 200 }),
    __param(0, (0, common_1.Query)('commodity')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "ragDocuments", null);
__decorate([
    (0, common_1.Post)('rag/documents'),
    openapi.ApiResponse({ status: 201 }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [add_rag_document_dto_1.AddRagDocumentDto]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "addRagDocument", null);
__decorate([
    (0, common_1.Delete)('rag/documents/:id'),
    openapi.ApiResponse({ status: 200 }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "removeRagDocument", null);
__decorate([
    (0, common_1.Get)('llm/usage'),
    openapi.ApiResponse({ status: 200 }),
    __param(0, (0, common_1.Query)('from')),
    __param(1, (0, common_1.Query)('to')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "llmUsage", null);
__decorate([
    (0, common_1.Patch)('llm/providers/:id'),
    openapi.ApiResponse({ status: 200 }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_llm_provider_dto_1.UpdateLlmProviderDto]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "updateLlmProvider", null);
__decorate([
    (0, common_1.Get)('metrics'),
    openapi.ApiResponse({ status: 200 }),
    __param(0, (0, common_1.Query)('from')),
    __param(1, (0, common_1.Query)('to')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "platformMetrics", null);
exports.AdminController = AdminController = __decorate([
    (0, swagger_1.ApiTags)('admin'),
    (0, common_1.Controller)('admin'),
    (0, roles_decorator_1.Roles)(client_1.Role.ADMIN),
    __metadata("design:paramtypes", [admin_content_service_1.AdminContentService,
        admin_moderation_service_1.AdminModerationService,
        admin_vision_service_1.AdminVisionService,
        admin_rag_service_1.AdminRagService,
        admin_llm_service_1.AdminLlmService,
        admin_metrics_service_1.AdminMetricsService])
], AdminController);
//# sourceMappingURL=admin.controller.js.map