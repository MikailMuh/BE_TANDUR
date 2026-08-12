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
exports.DiscussionsController = void 0;
const openapi = require("@nestjs/swagger");
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const raw_response_decorator_1 = require("../../common/decorators/raw-response.decorator");
const discussions_service_1 = require("./discussions.service");
const start_discussion_dto_1 = require("./dto/start-discussion.dto");
const send_message_dto_1 = require("./dto/send-message.dto");
const rate_message_dto_1 = require("./dto/rate-message.dto");
let DiscussionsController = class DiscussionsController {
    constructor(discussions) {
        this.discussions = discussions;
    }
    start(user, dto) {
        return this.discussions.start(user.userId, dto.scanId);
    }
    quota(user) {
        return this.discussions.getQuota(user.userId);
    }
    getOne(user, id) {
        return this.discussions.getDiscussion(user.userId, id);
    }
    async sendMessage(user, id, dto, res) {
        await this.discussions.streamMessage(res, user.userId, id, dto.content);
    }
    rate(user, id, dto) {
        return this.discussions.rateMessage(user.userId, id, dto.helpful);
    }
};
exports.DiscussionsController = DiscussionsController;
__decorate([
    (0, common_1.Post)('discussions'),
    openapi.ApiResponse({ status: 201 }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, start_discussion_dto_1.StartDiscussionDto]),
    __metadata("design:returntype", void 0)
], DiscussionsController.prototype, "start", null);
__decorate([
    (0, common_1.Get)('discussions/quota'),
    openapi.ApiResponse({ status: 200 }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], DiscussionsController.prototype, "quota", null);
__decorate([
    (0, common_1.Get)('discussions/:id'),
    openapi.ApiResponse({ status: 200 }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], DiscussionsController.prototype, "getOne", null);
__decorate([
    (0, common_1.Post)('discussions/:id/messages'),
    (0, raw_response_decorator_1.RawResponse)(),
    (0, common_1.HttpCode)(200),
    openapi.ApiResponse({ status: 200 }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __param(3, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, send_message_dto_1.SendMessageDto, Object]),
    __metadata("design:returntype", Promise)
], DiscussionsController.prototype, "sendMessage", null);
__decorate([
    (0, common_1.Post)('discussions/messages/:id/rate'),
    openapi.ApiResponse({ status: 201 }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, rate_message_dto_1.RateMessageDto]),
    __metadata("design:returntype", void 0)
], DiscussionsController.prototype, "rate", null);
exports.DiscussionsController = DiscussionsController = __decorate([
    (0, swagger_1.ApiTags)('discussions'),
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [discussions_service_1.DiscussionsService])
], DiscussionsController);
//# sourceMappingURL=discussions.controller.js.map