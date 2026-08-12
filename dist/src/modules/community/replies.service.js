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
exports.RepliesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const gamification_service_1 = require("../gamification/gamification.service");
const error_codes_1 = require("../../common/constants/error-codes");
const pagination_1 = require("../../common/utils/pagination");
const MAX_DEPTH = 2;
const CHILDREN_PREVIEW_SIZE = 5;
let RepliesService = class RepliesService {
    constructor(prisma, gamification) {
        this.prisma = prisma;
        this.gamification = gamification;
    }
    async list(questionId, sort = 'TOP') {
        const question = await this.prisma.question.findFirst({
            where: { id: questionId, deletedAt: null },
        });
        if (!question)
            throw new common_1.NotFoundException({ msg: 'Pertanyaan tidak ditemukan.' });
        const orderBy = sort === 'NEWEST' ? { createdAt: 'desc' } : { score: 'desc' };
        const [bestAnswer, topLevel] = await Promise.all([
            question.bestAnswerId
                ? this.prisma.reply.findUnique({
                    where: { id: question.bestAnswerId },
                    include: { author: true },
                })
                : Promise.resolve(null),
            this.prisma.reply.findMany({
                where: {
                    questionId,
                    parentId: null,
                    deletedAt: null,
                    id: { not: question.bestAnswerId ?? undefined },
                },
                orderBy,
                include: { author: true },
            }),
        ]);
        const items = await Promise.all(topLevel.map((r) => this.toNodeWithChildren(r)));
        return {
            msg: 'Balasan',
            data: {
                bestAnswer: bestAnswer ? this.toReplyDto(bestAnswer, 0) : null,
                items,
            },
        };
    }
    async loadMoreChildren(parentId, limit, cursor) {
        const parent = await this.prisma.reply.findUnique({ where: { id: parentId } });
        if (!parent)
            throw new common_1.NotFoundException({ msg: 'Balasan tidak ditemukan.' });
        const take = (0, pagination_1.clampLimit)(limit);
        const rows = await this.prisma.reply.findMany({
            where: {
                parentId,
                deletedAt: null,
                ...(cursor ? { createdAt: { lt: new Date(cursor) } } : {}),
            },
            orderBy: { createdAt: 'asc' },
            take: take + 1,
            include: { author: true },
        });
        const page = (0, pagination_1.toCursorPage)(rows, take, 'createdAt');
        return {
            msg: 'Balasan lanjutan',
            data: {
                items: page.items.map((r) => this.toReplyDto(r, parent.depth + 1)),
                nextCursor: page.nextCursor,
            },
        };
    }
    async create(userId, questionId, dto) {
        const question = await this.prisma.question.findFirst({
            where: { id: questionId, deletedAt: null },
        });
        if (!question)
            throw new common_1.NotFoundException({ msg: 'Pertanyaan tidak ditemukan.' });
        let depth = 0;
        if (dto.parentId) {
            const parent = await this.prisma.reply.findUnique({ where: { id: dto.parentId } });
            if (!parent)
                throw new common_1.NotFoundException({ msg: 'Balasan induk tidak ditemukan.' });
            if (parent.depth >= MAX_DEPTH) {
                throw new common_1.BadRequestException({
                    msg: { parentId: ['Balasan sudah mencapai kedalaman maksimal.'] },
                    code: error_codes_1.ErrorCode.DEPTH_LIMIT_REACHED,
                });
            }
            depth = parent.depth + 1;
        }
        const reply = await this.prisma.reply.create({
            data: { questionId, parentId: dto.parentId ?? null, authorId: userId, body: dto.body, depth },
        });
        await this.prisma.question.update({
            where: { id: questionId },
            data: { replyCount: { increment: 1 } },
        });
        const xp = await this.gamification.awardXp(userId, 10, 'REPLY_POSTED', 'REPLY', reply.id);
        void xp;
        return {
            msg: 'Balasan terkirim',
            data: { replyId: reply.id, depth: reply.depth, xpEarned: 10 },
        };
    }
    async markBest(userId, replyId) {
        const reply = await this.prisma.reply.findUnique({
            where: { id: replyId },
            include: { question: true },
        });
        if (!reply)
            throw new common_1.NotFoundException({ msg: 'Balasan tidak ditemukan.' });
        if (reply.question.authorId !== userId) {
            throw new common_1.ForbiddenException({ msg: 'Hanya penanya yang bisa menandai jawaban terbaik.' });
        }
        await this.prisma.question.update({
            where: { id: reply.questionId },
            data: { bestAnswerId: replyId, hasBestAnswer: true },
        });
        await this.gamification.awardXp(reply.authorId, 25, 'BEST_ANSWER_RECEIVED', 'REPLY', replyId);
        await this.prisma.user.update({
            where: { id: reply.authorId },
            data: { reputation: { increment: 15 } },
        });
        return {
            msg: 'Ditandai sebagai jawaban terbaik',
            data: { replyId, questionResolved: true, authorXpEarned: 25, authorReputationEarned: 15 },
        };
    }
    async unmarkBest(userId, replyId) {
        const reply = await this.prisma.reply.findUnique({
            where: { id: replyId },
            include: { question: true },
        });
        if (!reply)
            throw new common_1.NotFoundException({ msg: 'Balasan tidak ditemukan.' });
        if (reply.question.bestAnswerId !== replyId) {
            throw new common_1.BadRequestException({ msg: 'Balasan ini bukan jawaban terbaik.' });
        }
        if (reply.question.authorId !== userId) {
            throw new common_1.ForbiddenException({
                msg: 'Hanya penanya yang bisa melepas tanda jawaban terbaik.',
            });
        }
        await this.prisma.question.update({
            where: { id: reply.questionId },
            data: { bestAnswerId: null, hasBestAnswer: false },
        });
        return { msg: 'Tanda jawaban terbaik dilepas.' };
    }
    async remove(userId, replyId) {
        const reply = await this.prisma.reply.findUnique({ where: { id: replyId } });
        if (!reply || reply.deletedAt)
            throw new common_1.NotFoundException({ msg: 'Balasan tidak ditemukan.' });
        if (reply.authorId !== userId)
            throw new common_1.ForbiddenException({ msg: 'Akses ditolak.' });
        const childCount = await this.prisma.reply.count({
            where: { parentId: replyId, deletedAt: null },
        });
        if (childCount > 0) {
            throw new common_1.ForbiddenException({
                msg: 'Tidak bisa menghapus balasan yang punya balasan lanjutan.',
            });
        }
        await this.prisma.$transaction([
            this.prisma.reply.update({ where: { id: replyId }, data: { deletedAt: new Date() } }),
            this.prisma.question.update({
                where: { id: reply.questionId },
                data: { replyCount: { decrement: 1 } },
            }),
        ]);
        return { msg: 'Balasan dihapus.' };
    }
    async toNodeWithChildren(reply) {
        const [childCount, children] = await Promise.all([
            this.prisma.reply.count({ where: { parentId: reply.id, deletedAt: null } }),
            this.prisma.reply.findMany({
                where: { parentId: reply.id, deletedAt: null },
                orderBy: { score: 'desc' },
                take: CHILDREN_PREVIEW_SIZE,
                include: { author: true },
            }),
        ]);
        const childNodes = await Promise.all(children.map(async (child) => {
            const grandchildCount = await this.prisma.reply.count({
                where: { parentId: child.id, deletedAt: null },
            });
            return {
                ...this.toReplyDto(child, reply.depth + 1),
                childCount: grandchildCount,
                hasMoreChildren: grandchildCount > 0,
            };
        }));
        return {
            ...this.toReplyDto(reply, reply.depth),
            childCount,
            children: childNodes,
        };
    }
    toReplyDto(reply, depth) {
        return {
            replyId: reply.id,
            parentId: reply.parentId,
            body: reply.body,
            author: {
                userId: reply.author.id,
                fullName: reply.author.fullName,
                reputation: reply.author.reputation,
                isVerified: reply.author.isVerified,
            },
            score: reply.score,
            myVote: 0,
            depth,
            createdAt: reply.createdAt,
        };
    }
};
exports.RepliesService = RepliesService;
exports.RepliesService = RepliesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        gamification_service_1.GamificationService])
], RepliesService);
//# sourceMappingURL=replies.service.js.map