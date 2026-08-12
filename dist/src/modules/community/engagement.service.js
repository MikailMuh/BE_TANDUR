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
exports.EngagementService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const error_codes_1 = require("../../common/constants/error-codes");
let EngagementService = class EngagementService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async voteQuestion(userId, questionId, value) {
        const question = await this.prisma.question.findFirst({
            where: { id: questionId, deletedAt: null },
        });
        if (!question)
            throw new common_1.NotFoundException({ msg: 'Pertanyaan tidak ditemukan.' });
        if (question.authorId === userId) {
            throw new common_1.ForbiddenException({
                msg: 'Tidak bisa memberi suara pada pertanyaan sendiri.',
                code: error_codes_1.ErrorCode.SELF_VOTE_FORBIDDEN,
            });
        }
        const score = await this.applyVote(userId, 'QUESTION', questionId, value);
        await this.prisma.question.update({ where: { id: questionId }, data: { score } });
        const vote = await this.getMyVote(userId, 'QUESTION', questionId);
        return { msg: 'Suara tersimpan', data: { questionId, score, myVote: vote } };
    }
    async voteReply(userId, replyId, value) {
        const reply = await this.prisma.reply.findUnique({ where: { id: replyId } });
        if (!reply || reply.deletedAt)
            throw new common_1.NotFoundException({ msg: 'Balasan tidak ditemukan.' });
        if (reply.authorId === userId) {
            throw new common_1.ForbiddenException({
                msg: 'Tidak bisa memberi suara pada balasan sendiri.',
                code: error_codes_1.ErrorCode.SELF_VOTE_FORBIDDEN,
            });
        }
        const score = await this.applyVote(userId, 'REPLY', replyId, value);
        await this.prisma.reply.update({ where: { id: replyId }, data: { score } });
        const vote = await this.getMyVote(userId, 'REPLY', replyId);
        return { msg: 'Suara tersimpan', data: { replyId, score, myVote: vote } };
    }
    async report(userId, dto) {
        const existing = await this.prisma.report.findUnique({
            where: {
                reporterId_targetType_targetId: {
                    reporterId: userId,
                    targetType: dto.targetType,
                    targetId: dto.targetId,
                },
            },
        });
        if (existing) {
            throw new common_1.BadRequestException({ msg: 'Kamu sudah melaporkan konten ini.' });
        }
        const report = await this.prisma.report.create({
            data: {
                reporterId: userId,
                targetType: dto.targetType,
                targetId: dto.targetId,
                reason: dto.reason,
                note: dto.note,
            },
        });
        return { msg: 'Laporan terkirim. Tim kami akan meninjau.', data: { reportId: report.id } };
    }
    async getPublicProfile(userId) {
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        if (!user)
            throw new common_1.NotFoundException({ msg: 'Pengguna tidak ditemukan.' });
        const myReplyIds = await this.prisma.reply.findMany({
            where: { authorId: userId, deletedAt: null },
            select: { id: true },
        });
        const [bestAnswerCount, questionCount, replyCount] = await Promise.all([
            this.prisma.question.count({ where: { bestAnswerId: { in: myReplyIds.map((r) => r.id) } } }),
            this.prisma.question.count({ where: { authorId: userId, deletedAt: null } }),
            Promise.resolve(myReplyIds.length),
        ]);
        return {
            msg: 'Profil publik',
            data: {
                userId: user.id,
                fullName: user.fullName,
                avatarUrl: user.avatarUrl,
                reputation: user.reputation,
                isVerified: user.isVerified,
                verifiedNote: user.verifiedNote,
                bestAnswerCount,
                questionCount,
                replyCount,
                topCommodities: user.commodities,
                joinedAt: user.createdAt,
            },
        };
    }
    async applyVote(userId, targetType, targetId, value) {
        if (value === 0) {
            await this.prisma.vote.deleteMany({ where: { userId, targetType, targetId } });
        }
        else {
            await this.prisma.vote.upsert({
                where: { userId_targetType_targetId: { userId, targetType, targetId } },
                update: { value },
                create: { userId, targetType, targetId, value },
            });
        }
        const agg = await this.prisma.vote.aggregate({
            where: { targetType, targetId },
            _sum: { value: true },
        });
        return agg._sum.value ?? 0;
    }
    async getMyVote(userId, targetType, targetId) {
        const vote = await this.prisma.vote.findUnique({
            where: { userId_targetType_targetId: { userId, targetType, targetId } },
        });
        return vote?.value ?? 0;
    }
};
exports.EngagementService = EngagementService;
exports.EngagementService = EngagementService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], EngagementService);
//# sourceMappingURL=engagement.service.js.map