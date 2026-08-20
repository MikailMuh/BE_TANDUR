import { Commodity } from '@prisma/client';
export declare class CreateQuestionDto {
    title: string;
    body: string;
    commodity: Commodity;
    tags?: string[];
    photos?: string[];
    fromScanId?: string;
}
