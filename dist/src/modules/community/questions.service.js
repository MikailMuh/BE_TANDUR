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
exports.QuestionsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const gamification_service_1 = require("../gamification/gamification.service");
const pagination_1 = require("../../common/utils/pagination");
const EDIT_WINDOW_MS = 30 * 60 * 1000;
let QuestionsService = class QuestionsService {
    constructor(prisma, gamification) {
        this.prisma = prisma;
        this.gamification = gamification;
    }
    async list(params) {
        const take = (0, pagination_1.clampLimit)(params.limit);
        const where = {
            deletedAt: null,
            ...(params.commodity ? { commodity: params.commodity } : {}),
            ...(params.district ? { district: params.district } : {}),
            ...(params.tag ? { tags: { has: params.tag } } : {}),
            ...(params.sort === 'UNANSWERED' ? { hasBestAnswer: false } : {}),
            ...(params.cursor ? { createdAt: { lt: new Date(params.cursor) } } : {}),
        };
        const orderBy = params.sort === 'TOP' || params.sort === 'ACTIVE'
            ? [{ score: 'desc' }, { createdAt: 'desc' }]
            : [{ createdAt: 'desc' }];
        const rows = await this.prisma.question.findMany({
            where,
            orderBy,
            take: take + 1,
            include: { author: true },
        });
        const page = (0, pagination_1.toCursorPage)(rows, take, 'createdAt');
        return {
            msg: 'Pertanyaan',
            data: {
                items: page.items.map((q) => this.toListItem(q)),
                nextCursor: page.nextCursor,
            },
        };
    }
    async search(q, commodity, limit) {
        if (q.trim().length < 3) {
            throw new common_1.BadRequestException({ msg: 'Kata kunci minimal 3 karakter.' });
        }
        const take = (0, pagination_1.clampLimit)(limit);
        const rows = await this.prisma.question.findMany({
            where: {
                deletedAt: null,
                ...(commodity ? { commodity } : {}),
                OR: [
                    { title: { contains: q, mode: 'insensitive' } },
                    { body: { contains: q, mode: 'insensitive' } },
                    { tags: { has: q.toLowerCase() } },
                ],
            },
            orderBy: { score: 'desc' },
            take,
        });
        return {
            msg: 'Hasil pencarian',
            data: {
                items: rows.map((r) => ({
                    questionId: r.id,
                    title: r.title,
                    snippet: r.body.slice(0, 140),
                    score: r.score,
                    replyCount: r.replyCount,
                    hasBestAnswer: r.hasBestAnswer,
                })),
                nextCursor: null,
            },
        };
    }
    async findSimilar(dto) {
        const words = dto.title
            .toLowerCase()
            .split(/\s+/)
            .filter((w) => w.length > 3);
        if (words.length === 0)
            return { msg: 'Pertanyaan serupa', data: [] };
        const candidates = await this.prisma.question.findMany({
            where: {
                deletedAt: null,
                commodity: dto.commodity,
                OR: words.map((w) => ({ title: { contains: w, mode: 'insensitive' } })),
            },
            take: 20,
        });
        const scored = candidates
            .map((c) => {
            const candidateWords = new Set(c.title.toLowerCase().split(/\s+/));
            const overlap = words.filter((w) => candidateWords.has(w)).length;
            return { c, similarity: overlap / Math.max(words.length, candidateWords.size) };
        })
            .filter((s) => s.similarity > 0)
            .sort((a, b) => b.similarity - a.similarity)
            .slice(0, 5);
        return {
            msg: 'Pertanyaan serupa',
            data: scored.map(({ c, similarity }) => ({
                questionId: c.id,
                title: c.title,
                replyCount: c.replyCount,
                hasBestAnswer: c.hasBestAnswer,
                similarity: Math.round(similarity * 100) / 100,
            })),
        };
    }
    async create(userId, dto) {
        const question = await this.prisma.question.create({
            data: {
                authorId: userId,
                title: dto.title,
                body: dto.body,
                commodity: dto.commodity,
                tags: dto.tags ?? [],
                photos: dto.photos ?? [],
                fromScanId: dto.fromScanId,
            },
        });
        await this.gamification.awardXp(userId, 5, 'REPLY_POSTED', 'QUESTION', question.id);
        return {
            msg: 'Pertanyaan terkirim',
            data: { questionId: question.id, title: question.title, xpEarned: 5 },
        };
    }
    async getOne(userId, id) {
        const question = await this.prisma.question.findFirst({
            where: { id, deletedAt: null },
            include: { author: true },
        });
        if (!question)
            throw new common_1.NotFoundException({ msg: 'Pertanyaan tidak ditemukan.' });
        let attachedScan = null;
        if (question.fromScanId) {
            const scan = await this.prisma.scan.findUnique({ where: { id: question.fromScanId } });
            if (scan) {
                const predictions = scan.predictions;
                attachedScan = {
                    scanId: scan.id,
                    imageUrl: scan.imageUrl,
                    label: predictions[0]?.label ?? 'TIDAK_TERIDENTIFIKASI',
                };
            }
        }
        let myVote = 0;
        if (userId) {
            const vote = await this.prisma.vote.findUnique({
                where: { userId_targetType_targetId: { userId, targetType: 'QUESTION', targetId: id } },
            });
            myVote = vote?.value ?? 0;
        }
        return {
            msg: 'Pertanyaan',
            data: {
                questionId: question.id,
                title: question.title,
                body: question.body,
                commodity: question.commodity,
                tags: question.tags,
                district: question.district,
                photos: question.photos,
                attachedScan,
                author: {
                    userId: question.author.id,
                    fullName: question.author.fullName,
                    reputation: question.author.reputation,
                },
                score: question.score,
                myVote,
                replyCount: question.replyCount,
                createdAt: question.createdAt,
                canEdit: userId === question.authorId &&
                    Date.now() - question.createdAt.getTime() < EDIT_WINDOW_MS,
            },
        };
    }
    async update(userId, id, dto) {
        const question = await this.findOwnedOrThrow(userId, id);
        if (Date.now() - question.createdAt.getTime() > EDIT_WINDOW_MS) {
            throw new common_1.ForbiddenException({ msg: 'Pertanyaan hanya bisa diubah dalam 30 menit pertama.' });
        }
        const updated = await this.prisma.question.update({
            where: { id },
            data: { ...dto, editedAt: new Date() },
        });
        return {
            msg: 'Pertanyaan diperbarui',
            data: { questionId: updated.id, editedAt: updated.editedAt },
        };
    }
    async remove(userId, id) {
        const question = await this.findOwnedOrThrow(userId, id);
        if (question.replyCount > 0) {
            throw new common_1.ForbiddenException({
                msg: 'Tidak bisa menghapus pertanyaan yang sudah punya balasan.',
            });
        }
        await this.prisma.question.update({ where: { id }, data: { deletedAt: new Date() } });
        return { msg: 'Pertanyaan dihapus.' };
    }
    async getTags(commodity) {
        const rows = await this.prisma.question.findMany({
            where: { deletedAt: null, ...(commodity ? { commodity } : {}) },
            select: { tags: true },
        });
        const counts = new Map();
        for (const row of rows) {
            for (const tag of row.tags)
                counts.set(tag, (counts.get(tag) ?? 0) + 1);
        }
        const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]);
        return { msg: 'Label', data: sorted.map(([tag, count]) => ({ tag, count })) };
    }
    async findOwnedOrThrow(userId, id) {
        const question = await this.prisma.question.findFirst({ where: { id, deletedAt: null } });
        if (!question)
            throw new common_1.NotFoundException({ msg: 'Pertanyaan tidak ditemukan.' });
        if (question.authorId !== userId)
            throw new common_1.ForbiddenException({ msg: 'Akses ditolak.' });
        return question;
    }
    toListItem(q) {
        return {
            questionId: q.id,
            title: q.title,
            commodity: q.commodity,
            tags: q.tags,
            district: q.district,
            author: {
                userId: q.author.id,
                fullName: q.author.fullName,
                reputation: q.author.reputation,
                isVerified: q.author.isVerified,
            },
            score: q.score,
            myVote: 0,
            replyCount: q.replyCount,
            hasBestAnswer: q.hasBestAnswer,
            isAnswered: q.hasBestAnswer,
            createdAt: q.createdAt,
        };
    }
};
exports.QuestionsService = QuestionsService;
exports.QuestionsService = QuestionsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        gamification_service_1.GamificationService])
], QuestionsService);
//# sourceMappingURL=questions.service.js.map