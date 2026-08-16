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
exports.CommunityController = void 0;
const openapi = require("@nestjs/swagger");
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const throttler_1 = require("@nestjs/throttler");
const client_1 = require("@prisma/client");
const rate_limits_1 = require("../../common/constants/rate-limits");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const questions_service_1 = require("./questions.service");
const replies_service_1 = require("./replies.service");
const engagement_service_1 = require("./engagement.service");
const create_question_dto_1 = require("./dto/create-question.dto");
const update_question_dto_1 = require("./dto/update-question.dto");
const create_reply_dto_1 = require("./dto/create-reply.dto");
const vote_dto_1 = require("./dto/vote.dto");
const report_content_dto_1 = require("./dto/report-content.dto");
const similar_questions_dto_1 = require("./dto/similar-questions.dto");
let CommunityController = class CommunityController {
    constructor(questions, replies, engagement) {
        this.questions = questions;
        this.replies = replies;
        this.engagement = engagement;
    }
    list(commodity, sort, district, tag, limit, cursor) {
        return this.questions.list({ commodity, sort, district, tag, limit, cursor });
    }
    search(q, commodity, limit) {
        return this.questions.search(q ?? '', commodity, limit);
    }
    similar(dto) {
        return this.questions.findSimilar(dto);
    }
    create(user, dto) {
        return this.questions.create(user.userId, dto);
    }
    tags(commodity) {
        return this.questions.getTags(commodity);
    }
    userProfile(id) {
        return this.engagement.getPublicProfile(id);
    }
    loadMoreChildren(id, limit, cursor) {
        return this.replies.loadMoreChildren(id, limit, cursor);
    }
    voteReply(user, id, dto) {
        return this.engagement.voteReply(user.userId, id, dto.value);
    }
    markBest(user, id) {
        return this.replies.markBest(user.userId, id);
    }
    unmarkBest(user, id) {
        return this.replies.unmarkBest(user.userId, id);
    }
    removeReply(user, id) {
        return this.replies.remove(user.userId, id);
    }
    report(user, dto) {
        return this.engagement.report(user.userId, dto);
    }
    getOne(user, id) {
        return this.questions.getOne(user.userId, id);
    }
    update(user, id, dto) {
        return this.questions.update(user.userId, id, dto);
    }
    remove(user, id) {
        return this.questions.remove(user.userId, id);
    }
    voteQuestion(user, id, dto) {
        return this.engagement.voteQuestion(user.userId, id, dto.value);
    }
    listReplies(id, sort) {
        return this.replies.list(id, sort);
    }
    createReply(user, id, dto) {
        return this.replies.create(user.userId, id, dto);
    }
};
exports.CommunityController = CommunityController;
__decorate([
    (0, common_1.Get)('questions'),
    (0, swagger_1.ApiQuery)({ name: 'commodity', enum: client_1.Commodity, required: false }),
    (0, swagger_1.ApiQuery)({ name: 'sort', enum: ['NEWEST', 'TOP', 'ACTIVE', 'UNANSWERED'], required: false }),
    openapi.ApiResponse({ status: 200 }),
    __param(0, (0, common_1.Query)('commodity')),
    __param(1, (0, common_1.Query)('sort')),
    __param(2, (0, common_1.Query)('district')),
    __param(3, (0, common_1.Query)('tag')),
    __param(4, (0, common_1.Query)('limit')),
    __param(5, (0, common_1.Query)('cursor')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String, String, String]),
    __metadata("design:returntype", void 0)
], CommunityController.prototype, "list", null);
__decorate([
    (0, common_1.Get)('search'),
    (0, swagger_1.ApiQuery)({ name: 'commodity', enum: client_1.Commodity, required: false }),
    openapi.ApiResponse({ status: 200 }),
    __param(0, (0, common_1.Query)('q')),
    __param(1, (0, common_1.Query)('commodity')),
    __param(2, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], CommunityController.prototype, "search", null);
__decorate([
    (0, common_1.Post)('questions/similar'),
    openapi.ApiResponse({ status: 201 }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [similar_questions_dto_1.SimilarQuestionsDto]),
    __metadata("design:returntype", void 0)
], CommunityController.prototype, "similar", null);
__decorate([
    (0, common_1.Post)('questions'),
    (0, throttler_1.Throttle)({ default: rate_limits_1.RATE_LIMITS.CREATE_QUESTION }),
    openapi.ApiResponse({ status: 201 }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_question_dto_1.CreateQuestionDto]),
    __metadata("design:returntype", void 0)
], CommunityController.prototype, "create", null);
__decorate([
    (0, common_1.Get)('tags'),
    (0, swagger_1.ApiQuery)({ name: 'commodity', enum: client_1.Commodity, required: false }),
    openapi.ApiResponse({ status: 200 }),
    __param(0, (0, common_1.Query)('commodity')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CommunityController.prototype, "tags", null);
__decorate([
    (0, common_1.Get)('users/:id'),
    openapi.ApiResponse({ status: 200 }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CommunityController.prototype, "userProfile", null);
__decorate([
    (0, common_1.Get)('replies/:id/children'),
    openapi.ApiResponse({ status: 200 }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Query)('limit')),
    __param(2, (0, common_1.Query)('cursor')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], CommunityController.prototype, "loadMoreChildren", null);
__decorate([
    (0, common_1.Post)('replies/:id/vote'),
    (0, throttler_1.Throttle)({ default: rate_limits_1.RATE_LIMITS.VOTE }),
    openapi.ApiResponse({ status: 201 }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, vote_dto_1.VoteDto]),
    __metadata("design:returntype", void 0)
], CommunityController.prototype, "voteReply", null);
__decorate([
    (0, common_1.Post)('replies/:id/best'),
    openapi.ApiResponse({ status: 201 }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], CommunityController.prototype, "markBest", null);
__decorate([
    (0, common_1.Delete)('replies/:id/best'),
    openapi.ApiResponse({ status: 200 }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], CommunityController.prototype, "unmarkBest", null);
__decorate([
    (0, common_1.Delete)('replies/:id'),
    openapi.ApiResponse({ status: 200 }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], CommunityController.prototype, "removeReply", null);
__decorate([
    (0, common_1.Post)('reports'),
    openapi.ApiResponse({ status: 201 }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, report_content_dto_1.ReportContentDto]),
    __metadata("design:returntype", void 0)
], CommunityController.prototype, "report", null);
__decorate([
    (0, common_1.Get)('questions/:id'),
    openapi.ApiResponse({ status: 200 }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], CommunityController.prototype, "getOne", null);
__decorate([
    (0, common_1.Patch)('questions/:id'),
    openapi.ApiResponse({ status: 200 }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, update_question_dto_1.UpdateQuestionDto]),
    __metadata("design:returntype", void 0)
], CommunityController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)('questions/:id'),
    openapi.ApiResponse({ status: 200 }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], CommunityController.prototype, "remove", null);
__decorate([
    (0, common_1.Post)('questions/:id/vote'),
    (0, throttler_1.Throttle)({ default: rate_limits_1.RATE_LIMITS.VOTE }),
    openapi.ApiResponse({ status: 201 }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, vote_dto_1.VoteDto]),
    __metadata("design:returntype", void 0)
], CommunityController.prototype, "voteQuestion", null);
__decorate([
    (0, common_1.Get)('questions/:id/replies'),
    (0, swagger_1.ApiQuery)({ name: 'sort', enum: ['TOP', 'NEWEST'], required: false }),
    openapi.ApiResponse({ status: 200 }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Query)('sort')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], CommunityController.prototype, "listReplies", null);
__decorate([
    (0, common_1.Post)('questions/:id/replies'),
    (0, throttler_1.Throttle)({ default: rate_limits_1.RATE_LIMITS.CREATE_REPLY }),
    openapi.ApiResponse({ status: 201 }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, create_reply_dto_1.CreateReplyDto]),
    __metadata("design:returntype", void 0)
], CommunityController.prototype, "createReply", null);
exports.CommunityController = CommunityController = __decorate([
    (0, swagger_1.ApiTags)('community'),
    (0, common_1.Controller)('community'),
    __metadata("design:paramtypes", [questions_service_1.QuestionsService,
        replies_service_1.RepliesService,
        engagement_service_1.EngagementService])
], CommunityController);
//# sourceMappingURL=community.controller.js.map