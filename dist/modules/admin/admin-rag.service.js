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
exports.AdminRagService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const ALLOWED_EXTENSIONS = ['.pdf', '.txt'];
let AdminRagService = class AdminRagService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async list(commodity) {
        const documents = await this.prisma.ragDocument.findMany({
            where: { ...(commodity ? { commodity } : {}) },
            orderBy: { createdAt: 'desc' },
        });
        return {
            msg: 'Dokumen basis pengetahuan',
            data: documents.map((d) => ({
                documentId: d.id,
                title: d.title,
                publisher: d.publisher,
                year: d.year,
                sourceUrl: d.sourceUrl,
                commodity: d.commodity,
                chunkCount: d.chunkCount,
                indexedAt: d.indexedAt,
            })),
        };
    }
    async add(dto) {
        const hasAllowedExtension = ALLOWED_EXTENSIONS.some((ext) => dto.fileUrl.toLowerCase().endsWith(ext));
        if (!hasAllowedExtension) {
            throw new common_1.BadRequestException({ msg: 'Format berkas harus PDF atau teks.' });
        }
        const document = await this.prisma.ragDocument.create({
            data: {
                title: dto.title,
                publisher: dto.publisher,
                year: dto.year,
                sourceUrl: dto.sourceUrl,
                commodity: dto.commodity,
                fileUrl: dto.fileUrl,
            },
        });
        const jobId = document.id;
        return {
            msg: 'Dokumen diterima, sedang dipecah dan diindeks',
            data: { documentId: document.id, jobId },
        };
    }
    async remove(documentId) {
        const document = await this.prisma.ragDocument.findUnique({ where: { id: documentId } });
        if (!document)
            throw new common_1.NotFoundException({ msg: 'Dokumen tidak ditemukan.' });
        await this.prisma.ragDocument.delete({ where: { id: documentId } });
        return { msg: 'Dokumen dan seluruh potongannya dihapus.' };
    }
};
exports.AdminRagService = AdminRagService;
exports.AdminRagService = AdminRagService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AdminRagService);
//# sourceMappingURL=admin-rag.service.js.map