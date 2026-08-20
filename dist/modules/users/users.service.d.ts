import { PrismaService } from '../../prisma/prisma.service';
import { StorageService } from '../../common/storage/storage.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { RegisterDeviceDto } from './dto/register-device.dto';
export declare class UsersService {
    private readonly prisma;
    private readonly storage;
    constructor(prisma: PrismaService, storage: StorageService);
    getMe(userId: string): Promise<{
        msg: string;
        data: {
            userId: string;
            fullName: string;
            email: string;
            avatarUrl: string | null;
            roles: import(".prisma/client").$Enums.Role[];
            province: string | null;
            district: string | null;
            commodities: import(".prisma/client").$Enums.Commodity[];
            reputation: number;
            joinedAt: Date;
        };
    }>;
    updateMe(userId: string, dto: UpdateProfileDto): Promise<{
        msg: string;
        data: {
            userId: string;
            fullName: string;
        };
    }>;
    uploadAvatar(userId: string, file: Express.Multer.File): Promise<{
        msg: string;
        data: {
            avatarUrl: string;
        };
    }>;
    registerDevice(userId: string, dto: RegisterDeviceDto): Promise<{
        msg: string;
    }>;
    deleteMe(userId: string, password: string): Promise<{
        msg: string;
    }>;
    private findOrThrow;
}
