"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const bcrypt = require("bcrypt");
const prisma_service_1 = require("../../prisma/prisma.service");
const mailer_service_1 = require("../../common/mailer/mailer.service");
const error_codes_1 = require("../../common/constants/error-codes");
const token_util_1 = require("./token.util");
const BCRYPT_ROUNDS = 12;
let AuthService = class AuthService {
    constructor(prisma, jwt, mailer) {
        this.prisma = prisma;
        this.jwt = jwt;
        this.mailer = mailer;
    }
    async signUp(dto) {
        const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
        if (existing) {
            throw new common_1.BadRequestException({ msg: { email: ['Email sudah terdaftar.'] } });
        }
        const passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);
        const user = await this.prisma.user.create({
            data: {
                fullName: dto.fullName,
                email: dto.email,
                passwordHash,
                gamificationProfile: { create: {} },
                notificationPref: { create: {} },
            },
        });
        const tokens = await this.issueTokens(user.id, user.roles);
        return { msg: 'Akun dibuat', data: { userId: user.id, ...tokens } };
    }
    async signIn(dto) {
        const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
        if (!user || !user.passwordHash) {
            throw new common_1.UnauthorizedException({ msg: 'Email atau password salah.' });
        }
        const valid = await bcrypt.compare(dto.password, user.passwordHash);
        if (!valid) {
            throw new common_1.UnauthorizedException({ msg: 'Email atau password salah.' });
        }
        const tokens = await this.issueTokens(user.id, user.roles);
        return {
            msg: 'Login berhasil',
            data: { userId: user.id, fullName: user.fullName, roles: user.roles, ...tokens },
        };
    }
    async googleSignIn(dto) {
        const res = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(dto.idToken)}`);
        if (!res.ok) {
            throw new common_1.UnauthorizedException({ msg: 'Token Google tidak valid.' });
        }
        const info = (await res.json());
        const expectedAudience = process.env.GOOGLE_OAUTH_CLIENT_ID;
        if (expectedAudience && info.aud !== expectedAudience) {
            throw new common_1.UnauthorizedException({ msg: 'Token Google tidak valid.' });
        }
        let user = await this.prisma.user.findUnique({ where: { googleSub: info.sub } });
        let isNewUser = false;
        if (!user) {
            const byEmail = await this.prisma.user.findUnique({ where: { email: info.email } });
            if (byEmail) {
                user = await this.prisma.user.update({
                    where: { id: byEmail.id },
                    data: { googleSub: info.sub },
                });
            }
            else {
                isNewUser = true;
                user = await this.prisma.user.create({
                    data: {
                        fullName: info.name ?? info.email.split('@')[0],
                        email: info.email,
                        googleSub: info.sub,
                        gamificationProfile: { create: {} },
                        notificationPref: { create: {} },
                    },
                });
            }
        }
        const tokens = await this.issueTokens(user.id, user.roles);
        return { msg: 'Login berhasil', data: { userId: user.id, isNewUser, ...tokens } };
    }
    async refresh(refreshToken) {
        const tokenHash = (0, token_util_1.hashToken)(refreshToken);
        const stored = await this.prisma.refreshToken.findUnique({ where: { tokenHash } });
        if (!stored || stored.revokedAt || stored.expiresAt < new Date()) {
            throw new common_1.UnauthorizedException({
                msg: 'Refresh token tidak valid atau kedaluwarsa.',
                code: error_codes_1.ErrorCode.AUTH_REFRESH_INVALID,
            });
        }
        const user = await this.prisma.user.findUnique({ where: { id: stored.userId } });
        if (!user) {
            throw new common_1.UnauthorizedException({ msg: 'Refresh token tidak valid atau kedaluwarsa.' });
        }
        const accessToken = await this.signAccessToken(user.id, user.roles);
        return { msg: 'Token diperbarui', data: { accessToken, expiresIn: token_util_1.ACCESS_TOKEN_TTL_SECONDS } };
    }
    async forgotPassword(email) {
        const user = await this.prisma.user.findUnique({ where: { email } });
        if (user) {
            const token = (0, token_util_1.generateOpaqueToken)();
            await this.prisma.passwordResetToken.create({
                data: {
                    userId: user.id,
                    tokenHash: (0, token_util_1.hashToken)(token),
                    expiresAt: (0, token_util_1.msFromNow)(token_util_1.PASSWORD_RESET_TTL_MS),
                },
            });
            await this.mailer.send(user.email, 'Reset password TANDUR', `Gunakan tautan berikut untuk mengatur ulang password kamu (berlaku 1 jam): https://tandur.id/reset-password?token=${token}`);
        }
        return { msg: 'Kalau email terdaftar, kami kirim tautan reset.' };
    }
    async resetPassword(dto) {
        const stored = await this.prisma.passwordResetToken.findUnique({
            where: { tokenHash: (0, token_util_1.hashToken)(dto.token) },
        });
        if (!stored || stored.usedAt || stored.expiresAt < new Date()) {
            throw new common_1.BadRequestException({
                msg: { token: ['Tautan tidak valid atau kedaluwarsa.'] },
            });
        }
        const passwordHash = await bcrypt.hash(dto.newPassword, BCRYPT_ROUNDS);
        await this.prisma.$transaction([
            this.prisma.user.update({ where: { id: stored.userId }, data: { passwordHash } }),
            this.prisma.passwordResetToken.update({
                where: { id: stored.id },
                data: { usedAt: new Date() },
            }),
            this.prisma.refreshToken.updateMany({
                where: { userId: stored.userId, revokedAt: null },
                data: { revokedAt: new Date() },
            }),
        ]);
        return { msg: 'Password diubah. Silakan masuk.' };
    }
    async logout(refreshToken) {
        const tokenHash = (0, token_util_1.hashToken)(refreshToken);
        const stored = await this.prisma.refreshToken.findUnique({ where: { tokenHash } });
        if (!stored) {
            throw new common_1.UnauthorizedException({ msg: 'Token tidak valid.' });
        }
        await this.prisma.refreshToken.update({
            where: { tokenHash },
            data: { revokedAt: new Date() },
        });
        return { msg: 'Berhasil keluar.' };
    }
    async issueTokens(userId, roles) {
        const accessToken = await this.signAccessToken(userId, roles);
        const refreshToken = (0, token_util_1.generateOpaqueToken)();
        await this.prisma.refreshToken.create({
            data: {
                userId,
                tokenHash: (0, token_util_1.hashToken)(refreshToken),
                expiresAt: (0, token_util_1.msFromNow)(token_util_1.REFRESH_TOKEN_TTL_MS),
            },
        });
        return { accessToken, refreshToken, expiresIn: token_util_1.ACCESS_TOKEN_TTL_SECONDS };
    }
    signAccessToken(userId, roles) {
        return this.jwt.signAsync({ userId, roles }, { secret: process.env.JWT_ACCESS_SECRET, expiresIn: token_util_1.ACCESS_TOKEN_TTL_SECONDS });
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        jwt_1.JwtService,
        mailer_service_1.MailerService])
], AuthService);
//# sourceMappingURL=auth.service.js.map