import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { PrismaService } from '../../prisma/prisma.service';
import { MailerService } from '../../common/mailer/mailer.service';

describe('AuthService', () => {
  let prisma: {
    user: Record<string, jest.Mock>;
    refreshToken: Record<string, jest.Mock>;
    passwordResetToken: Record<string, jest.Mock>;
    $transaction: jest.Mock;
  };
  let jwt: JwtService;
  let mailer: MailerService;
  let service: AuthService;

  beforeEach(() => {
    prisma = {
      user: { findUnique: jest.fn(), create: jest.fn(), update: jest.fn() },
      refreshToken: {
        findUnique: jest.fn(),
        create: jest.fn().mockResolvedValue({}),
        update: jest.fn(),
        updateMany: jest.fn(),
      },
      passwordResetToken: { create: jest.fn(), findUnique: jest.fn(), update: jest.fn() },
      $transaction: jest.fn((ops: unknown[]) => Promise.all(ops)),
    };
    jwt = { signAsync: jest.fn().mockResolvedValue('signed.jwt.token') } as unknown as JwtService;
    mailer = { send: jest.fn().mockResolvedValue(undefined) } as unknown as MailerService;
    service = new AuthService(prisma as unknown as PrismaService, jwt, mailer);
  });

  describe('signUp', () => {
    it('rejects a duplicate email', async () => {
      prisma.user.findUnique.mockResolvedValue({ id: 'u1' });
      await expect(
        service.signUp({ fullName: 'Reza', email: 'reza@mail.com', password: 'RahasiaKuat123' }),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('creates a user with a hashed password and returns tokens', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      prisma.user.create.mockResolvedValue({ id: 'u1', roles: ['USER'] });

      const result = await service.signUp({
        fullName: 'Reza',
        email: 'reza@mail.com',
        password: 'RahasiaKuat123',
      });

      const createArgs = prisma.user.create.mock.calls[0][0];
      expect(createArgs.data.passwordHash).not.toBe('RahasiaKuat123');
      expect(await bcrypt.compare('RahasiaKuat123', createArgs.data.passwordHash)).toBe(true);
      expect(result.data.userId).toBe('u1');
      expect(result.data.accessToken).toBe('signed.jwt.token');
      expect(result.data.expiresIn).toBe(3600);
    });
  });

  describe('signIn', () => {
    it('rejects a wrong password', async () => {
      const passwordHash = await bcrypt.hash('RahasiaKuat123', 4);
      prisma.user.findUnique.mockResolvedValue({ id: 'u1', passwordHash, roles: ['USER'] });

      await expect(
        service.signIn({ email: 'reza@mail.com', password: 'salah' }),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    });

    it('accepts a correct password', async () => {
      const passwordHash = await bcrypt.hash('RahasiaKuat123', 4);
      prisma.user.findUnique.mockResolvedValue({
        id: 'u1',
        fullName: 'Reza',
        roles: ['USER'],
        passwordHash,
      });

      const result = await service.signIn({ email: 'reza@mail.com', password: 'RahasiaKuat123' });
      expect(result.data.userId).toBe('u1');
    });
  });

  describe('forgotPassword', () => {
    it('returns the generic message even when the email does not exist (no enumeration)', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      const result = await service.forgotPassword('unknown@mail.com');
      expect(result.msg).toBe('Kalau email terdaftar, kami kirim tautan reset.');
      expect(mailer.send).not.toHaveBeenCalled();
    });

    it('creates a reset token and emails it when the user exists', async () => {
      prisma.user.findUnique.mockResolvedValue({ id: 'u1', email: 'reza@mail.com' });
      const result = await service.forgotPassword('reza@mail.com');
      expect(result.msg).toBe('Kalau email terdaftar, kami kirim tautan reset.');
      expect(prisma.passwordResetToken.create).toHaveBeenCalled();
      expect(mailer.send).toHaveBeenCalled();
    });
  });

  describe('logout', () => {
    it('rejects an unknown refresh token', async () => {
      prisma.refreshToken.findUnique.mockResolvedValue(null);
      await expect(service.logout('unknown-token')).rejects.toBeInstanceOf(UnauthorizedException);
    });

    it('revokes a known refresh token', async () => {
      prisma.refreshToken.findUnique.mockResolvedValue({ tokenHash: 'hash' });
      const result = await service.logout('known-token');
      expect(result.msg).toBe('Berhasil keluar.');
      expect(prisma.refreshToken.update).toHaveBeenCalled();
    });
  });
});
