import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { UsersService } from './users.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { RegisterDeviceDto } from './dto/register-device.dto';
import { DeleteAccountDto } from './dto/delete-account.dto';
export declare class UsersController {
    private readonly users;
    constructor(users: UsersService);
    getMe(user: AuthenticatedUser): Promise<{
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
    updateMe(user: AuthenticatedUser, dto: UpdateProfileDto): Promise<{
        msg: string;
        data: {
            userId: string;
            fullName: string;
        };
    }>;
    uploadAvatar(user: AuthenticatedUser, file: Express.Multer.File): Promise<{
        msg: string;
        data: {
            avatarUrl: string;
        };
    }>;
    registerDevice(user: AuthenticatedUser, dto: RegisterDeviceDto): Promise<{
        msg: string;
    }>;
    deleteMe(user: AuthenticatedUser, dto: DeleteAccountDto): Promise<{
        msg: string;
    }>;
}
