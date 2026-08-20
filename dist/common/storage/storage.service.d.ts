export declare class StorageService {
    private readonly logger;
    private readonly client;
    private readonly bucket;
    constructor();
    uploadBuffer(path: string, buffer: Buffer, contentType: string): Promise<string>;
    createSignedUploadUrl(path: string): Promise<{
        uploadUrl: string;
        token: string;
    }>;
    publicUrl(path: string): string;
}
