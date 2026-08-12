import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../prisma/prisma.service';
import { MailerService } from '../../common/mailer/mailer.service';
import { ErrorCode } from '../../common/constants/error-codes';
import {
  ACCESS_TOKEN_TTL_SECONDS,
  PASSWORD_RESET_TTL_MS,
  REFRESH_TOKEN_TTL_MS,
  generateOpaqueToken,
  hashToken,
  msFromNow,
} from './token.util';
import { SignUpDto } from './dto/sign-up.dto';
import { SignInDto } from './dto/sign-in.dto';
import { GoogleSignInDto } from './dto/google-sign-in.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';

const BCRYPT_ROUNDS = 12;

interface IssuedTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

interface GoogleTokenInfo {
  sub: string;
  email: string;
  email_verified: string;
  name?: string;
  aud: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly mailer: MailerService,
  ) {}

  async signUp(dto: SignUpDto) {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) {
      throw new BadRequestException({ msg: { email: ['Email sudah terdaftar.'] } });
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

  async signIn(dto: SignInDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user || !user.passwordHash) {
      throw new UnauthorizedException({ msg: 'Email atau password salah.' });
    }
    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException({ msg: 'Email atau password salah.' });
    }

    const tokens = await this.issueTokens(user.id, user.roles);
    return {
      msg: 'Login berhasil',
      data: { userId: user.id, fullName: user.fullName, roles: user.roles, ...tokens },
    };
  }

  /**
   * Verifies the Google ID token via Google's tokeninfo endpoint and checks
   * the audience matches our OAuth client. This is the simple/dependency-free
   * approach; swap for google-auth-library's offline JWKS verification if
   * per-request network round-trips to Google become a latency concern.
   */
  async googleSignIn(dto: GoogleSignInDto) {
    const res = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(dto.idToken)}`,
    );
    if (!res.ok) {
      throw new UnauthorizedException({ msg: 'Token Google tidak valid.' });
    }
    const info = (await res.json()) as GoogleTokenInfo;
    const expectedAudience = process.env.GOOGLE_OAUTH_CLIENT_ID;
    if (expectedAudience && info.aud !== expectedAudience) {
      throw new UnauthorizedException({ msg: 'Token Google tidak valid.' });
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
      } else {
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

  async refresh(refreshToken: string) {
    const tokenHash = hashToken(refreshToken);
    const stored = await this.prisma.refreshToken.findUnique({ where: { tokenHash } });
    if (!stored || stored.revokedAt || stored.expiresAt < new Date()) {
      throw new UnauthorizedException({
        msg: 'Refresh token tidak valid atau kedaluwarsa.',
        code: ErrorCode.AUTH_REFRESH_INVALID,
      });
    }

    const user = await this.prisma.user.findUnique({ where: { id: stored.userId } });
    if (!user) {
      throw new UnauthorizedException({ msg: 'Refresh token tidak valid atau kedaluwarsa.' });
    }

    const accessToken = await this.signAccessToken(user.id, user.roles);
    return { msg: 'Token diperbarui', data: { accessToken, expiresIn: ACCESS_TOKEN_TTL_SECONDS } };
  }

  /** Always returns the same generic message whether or not the email exists, to avoid user enumeration. */
  async forgotPassword(email: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (user) {
      const token = generateOpaqueToken();
      await this.prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash: hashToken(token),
          expiresAt: msFromNow(PASSWORD_RESET_TTL_MS),
        },
      });
      await this.mailer.send(
        user.email,
        'Reset password TANDUR',
        `Gunakan tautan berikut untuk mengatur ulang password kamu (berlaku 1 jam): https://tandur.id/reset-password?token=${token}`,
      );
    }
    return { msg: 'Kalau email terdaftar, kami kirim tautan reset.' };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const stored = await this.prisma.passwordResetToken.findUnique({
      where: { tokenHash: hashToken(dto.token) },
    });
    if (!stored || stored.usedAt || stored.expiresAt < new Date()) {
      throw new BadRequestException({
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

  async logout(refreshToken: string) {
    const tokenHash = hashToken(refreshToken);
    const stored = await this.prisma.refreshToken.findUnique({ where: { tokenHash } });
    if (!stored) {
      throw new UnauthorizedException({ msg: 'Token tidak valid.' });
    }
    await this.prisma.refreshToken.update({
      where: { tokenHash },
      data: { revokedAt: new Date() },
    });
    return { msg: 'Berhasil keluar.' };
  }

  private async issueTokens(userId: string, roles: string[]): Promise<IssuedTokens> {
    const accessToken = await this.signAccessToken(userId, roles);
    const refreshToken = generateOpaqueToken();
    await this.prisma.refreshToken.create({
      data: {
        userId,
        tokenHash: hashToken(refreshToken),
        expiresAt: msFromNow(REFRESH_TOKEN_TTL_MS),
      },
    });
    return { accessToken, refreshToken, expiresIn: ACCESS_TOKEN_TTL_SECONDS };
  }

  private signAccessToken(userId: string, roles: string[]): Promise<string> {
    return this.jwt.signAsync(
      { userId, roles },
      { secret: process.env.JWT_ACCESS_SECRET, expiresIn: ACCESS_TOKEN_TTL_SECONDS },
    );
  }
}
