import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { AuthService } from './auth.service';
import { SignUpDto } from './dto/sign-up.dto';
import { SignInDto } from './dto/sign-in.dto';
import { GoogleSignInDto } from './dto/google-sign-in.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { LogoutDto } from './dto/logout.dto';
export declare class AuthController {
    private readonly auth;
    constructor(auth: AuthService);
    signUp(dto: SignUpDto): Promise<{
        msg: string;
        data: {
            accessToken: string;
            refreshToken: string;
            expiresIn: number;
            userId: string;
        };
    }>;
    signIn(dto: SignInDto): Promise<{
        msg: string;
        data: {
            accessToken: string;
            refreshToken: string;
            expiresIn: number;
            userId: string;
            fullName: string;
            roles: import(".prisma/client").$Enums.Role[];
        };
    }>;
    google(dto: GoogleSignInDto): Promise<{
        msg: string;
        data: {
            accessToken: string;
            refreshToken: string;
            expiresIn: number;
            userId: string;
            isNewUser: boolean;
        };
    }>;
    refresh(dto: RefreshTokenDto): Promise<{
        msg: string;
        data: {
            accessToken: string;
            expiresIn: number;
        };
    }>;
    forgotPassword(dto: ForgotPasswordDto): Promise<{
        msg: string;
    }>;
    resetPassword(dto: ResetPasswordDto): Promise<{
        msg: string;
    }>;
    logout(_user: AuthenticatedUser, dto: LogoutDto): Promise<{
        msg: string;
    }>;
}
