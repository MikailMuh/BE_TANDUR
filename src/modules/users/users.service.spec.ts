import * as bcrypt from 'bcrypt';
import { ForbiddenException } from '@nestjs/common';
import { UsersService } from './users.service';
import { PrismaService } from '../../prisma/prisma.service';
import { StorageService } from '../../common/storage/storage.service';

describe('UsersService', () => {
  const buildService = (userOverrides: Record<string, unknown> = {}) => {
    const prisma = {
      user: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'u1',
          passwordHash: null,
          ...userOverrides,
        }),
        update: jest.fn(),
      },
    };
    const storage = {
      uploadBuffer: jest.fn().mockResolvedValue('https://cdn.tandur.id/av/abc.webp'),
    };
    const service = new UsersService(
      prisma as unknown as PrismaService,
      storage as unknown as StorageService,
    );
    return { service, prisma, storage };
  };

  describe('deleteMe', () => {
    it('rejects a Google-only account (no password hash) rather than accepting any password', async () => {
      const { service } = buildService({ passwordHash: null });
      await expect(service.deleteMe('u1', 'anything')).rejects.toBeInstanceOf(ForbiddenException);
    });

    it('rejects a wrong password', async () => {
      const passwordHash = await bcrypt.hash('RahasiaKuat123', 4);
      const { service } = buildService({ passwordHash });
      await expect(service.deleteMe('u1', 'salah')).rejects.toBeInstanceOf(ForbiddenException);
    });

    it('schedules deletion 30 days out on a correct password', async () => {
      const passwordHash = await bcrypt.hash('RahasiaKuat123', 4);
      const { service, prisma } = buildService({ passwordHash });

      const result = await service.deleteMe('u1', 'RahasiaKuat123');

      expect(result.msg).toBe('Akun dijadwalkan dihapus dalam 30 hari.');
      const updateArgs = prisma.user.update.mock.calls[0][0];
      const daysOut =
        (updateArgs.data.deletionScheduledFor.getTime() - Date.now()) / (1000 * 60 * 60 * 24);
      expect(daysOut).toBeGreaterThan(29);
      expect(daysOut).toBeLessThan(31);
    });
  });

  describe('uploadAvatar', () => {
    it('rejects a file over 2MB', async () => {
      const { service } = buildService();
      const bigFile = { size: 3 * 1024 * 1024, mimetype: 'image/webp', buffer: Buffer.alloc(0) };
      await expect(
        service.uploadAvatar('u1', bigFile as Express.Multer.File),
      ).rejects.toMatchObject({
        response: { msg: 'Ukuran file maksimal 2 MB.' },
      });
    });
  });
});
