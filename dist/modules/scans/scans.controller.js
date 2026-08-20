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
exports.ScansController = void 0;
const openapi = require("@nestjs/swagger");
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const scans_service_1 = require("./scans.service");
const save_scan_dto_1 = require("./dto/save-scan.dto");
const flag_scan_dto_1 = require("./dto/flag-scan.dto");
let ScansController = class ScansController {
    constructor(scans) {
        this.scans = scans;
    }
    save(user, dto) {
        return this.scans.saveScan(user.userId, dto);
    }
    getOne(user, id) {
        return this.scans.getScan(user.userId, id);
    }
    flag(user, id, dto) {
        return this.scans.flagScan(user.userId, id, dto);
    }
    remove(user, id) {
        return this.scans.deleteScan(user.userId, id);
    }
    timeline(user, id, limit, cursor) {
        return this.scans.getTimeline(user.userId, id, limit, cursor);
    }
};
exports.ScansController = ScansController;
__decorate([
    (0, common_1.Post)('scans'),
    openapi.ApiResponse({ status: 201, type: Object }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, save_scan_dto_1.SaveScanDto]),
    __metadata("design:returntype", void 0)
], ScansController.prototype, "save", null);
__decorate([
    (0, common_1.Get)('scans/:id'),
    openapi.ApiResponse({ status: 200 }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], ScansController.prototype, "getOne", null);
__decorate([
    (0, common_1.Post)('scans/:id/flag'),
    openapi.ApiResponse({ status: 201 }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, flag_scan_dto_1.FlagScanDto]),
    __metadata("design:returntype", void 0)
], ScansController.prototype, "flag", null);
__decorate([
    (0, common_1.Delete)('scans/:id'),
    openapi.ApiResponse({ status: 200 }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], ScansController.prototype, "remove", null);
__decorate([
    (0, common_1.Get)('plants/:id/scans'),
    openapi.ApiResponse({ status: 200 }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Query)('limit')),
    __param(3, (0, common_1.Query)('cursor')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", void 0)
], ScansController.prototype, "timeline", null);
exports.ScansController = ScansController = __decorate([
    (0, swagger_1.ApiTags)('scans'),
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [scans_service_1.ScansService])
], ScansController);
//# sourceMappingURL=scans.controller.js.map