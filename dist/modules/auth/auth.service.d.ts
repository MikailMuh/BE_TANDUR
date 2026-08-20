import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../prisma/prisma.service';
import { MailerService } from '../../common/mailer/mailer.service';
import { SignUpDto } from './dto/sign-up.dto';
import { SignInDto } from './dto/sign-in.dto';
import { GoogleSignInDto } from './dto/google-sign-in.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
export declare class AuthService {
    private readonly prisma;
    private readonly jwt;
    private readonly mailer;
    constructor(prisma: PrismaService, jwt: JwtService, mailer: MailerService);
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
    googleSignIn(dto: GoogleSignInDto): Promise<{
        msg: string;
        data: {
            accessToken: string;
            refreshToken: string;
            expiresIn: number;
            userId: string;
            isNewUser: boolean;
        };
    }>;
    refresh(refreshToken: string): Promise<{
        msg: string;
        data: {
            accessToken: string;
            expiresIn: number;
        };
    }>;
    forgotPassword(email: string): Promise<{
        msg: string;
    }>;
    resetPassword(dto: ResetPasswordDto): Promise<{
        msg: string;
    }>;
    logout(refreshToken: string): Promise<{
        msg: string;
    }>;
    private issueTokens;
    private signAccessToken;
}
