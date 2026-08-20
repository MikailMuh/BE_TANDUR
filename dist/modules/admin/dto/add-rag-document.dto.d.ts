import { Commodity } from '@prisma/client';
export declare class AddRagDocumentDto {
    title: string;
    publisher: string;
    year: number;
    sourceUrl: string;
    commodity?: Commodity;
    fileUrl: string;
}
