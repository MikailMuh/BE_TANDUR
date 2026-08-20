import { ContentStatus, ContentType } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { PublishContentDto } from './dto/publish-content.dto';
export declare class AdminContentService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getQueue(status?: ContentStatus, type?: ContentType): Promise<{
        msg: string;
        data: {
            contentId: string;
            type: string;
            title: string;
            levelCode: string;
            author: string;
            reviewedBy: string | null;
            status: import(".prisma/client").$Enums.ContentStatus;
            createdAt: Date;
        }[];
    }>;
    publish(contentId: string, dto: PublishContentDto): Promise<{
        msg: string;
        data: {
            contentId: string;
            status: import(".prisma/client").$Enums.ContentStatus;
            publishedAt: Date | null;
        };
    }>;
}
