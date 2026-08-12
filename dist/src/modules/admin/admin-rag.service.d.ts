import { Commodity } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { AddRagDocumentDto } from './dto/add-rag-document.dto';
export declare class AdminRagService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    list(commodity?: Commodity): Promise<{
        msg: string;
        data: {
            documentId: string;
            title: string;
            publisher: string;
            year: number;
            sourceUrl: string;
            commodity: import(".prisma/client").$Enums.Commodity | null;
            chunkCount: number;
            indexedAt: Date | null;
        }[];
    }>;
    add(dto: AddRagDocumentDto): Promise<{
        msg: string;
        data: {
            documentId: string;
            jobId: string;
        };
    }>;
    remove(documentId: string): Promise<{
        msg: string;
    }>;
}
