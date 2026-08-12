import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Commodity } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { AddRagDocumentDto } from './dto/add-rag-document.dto';

const ALLOWED_EXTENSIONS = ['.pdf', '.txt'];

@Injectable()
export class AdminRagService {
  constructor(private readonly prisma: PrismaService) {}

  async list(commodity?: Commodity) {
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

  /** Chunking + embedding happens in ai-service (see ai-service/README.md) -- this creates the document row and returns 202; a worker calls ai-service, writes RagChunk rows, then sets indexedAt. Not yet wired (needs the BullMQ + ai-service pieces noted throughout Slices 5/6/8). */
  async add(dto: AddRagDocumentDto) {
    const hasAllowedExtension = ALLOWED_EXTENSIONS.some((ext) =>
      dto.fileUrl.toLowerCase().endsWith(ext),
    );
    if (!hasAllowedExtension) {
      throw new BadRequestException({ msg: 'Format berkas harus PDF atau teks.' });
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
    const jobId = document.id; // TODO: real BullMQ job id once the indexing queue exists
    return {
      msg: 'Dokumen diterima, sedang dipecah dan diindeks',
      data: { documentId: document.id, jobId },
    };
  }

  async remove(documentId: string) {
    const document = await this.prisma.ragDocument.findUnique({ where: { id: documentId } });
    if (!document) throw new NotFoundException({ msg: 'Dokumen tidak ditemukan.' });
    await this.prisma.ragDocument.delete({ where: { id: documentId } });
    return { msg: 'Dokumen dan seluruh potongannya dihapus.' };
  }
}
