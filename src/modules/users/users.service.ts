import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../prisma/prisma.service';
import { StorageService } from '../../common/storage/storage.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { RegisterDeviceDto } from './dto/register-device.dto';

const AVATAR_MAX_BYTES = 2 * 1024 * 1024;
const ACCOUNT_DELETION_GRACE_DAYS = 30;

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {}

  async getMe(userId: string) {
    const user = await this.findOrThrow(userId);
    return {
      msg: 'Profil',
      data: {
        userId: user.id,
        fullName: user.fullName,
        email: user.email,
        avatarUrl: user.avatarUrl,
        roles: user.roles,
        province: user.province,
        district: user.district,
        commodities: user.commodities,
        reputation: user.reputation,
        joinedAt: user.createdAt,
      },
    };
  }

  async updateMe(userId: string, dto: UpdateProfileDto) {
    const user = await this.prisma.user.update({ where: { id: userId }, data: dto });
    return { msg: 'Profil diperbarui', data: { userId: user.id, fullName: user.fullName } };
  }

  async uploadAvatar(userId: string, file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException({ msg: 'Berkas foto wajib diunggah.' });
    }
    if (file.size > AVATAR_MAX_BYTES) {
      throw new BadRequestException({ msg: 'Ukuran file maksimal 2 MB.' });
    }

    const ext = (file.mimetype.split('/')[1] ?? 'webp').replace('jpeg', 'jpg');
    const path = `avatars/${userId}.${ext}`;
    const avatarUrl = await this.storage.uploadBuffer(path, file.buffer, file.mimetype);

    await this.prisma.user.update({ where: { id: userId }, data: { avatarUrl } });
    return { msg: 'Foto profil diperbarui', data: { avatarUrl } };
  }

  async registerDevice(userId: string, dto: RegisterDeviceDto) {
    await this.prisma.device.upsert({
      where: { userId_fcmToken: { userId, fcmToken: dto.fcmToken } },
      update: { platform: dto.platform },
      create: { userId, fcmToken: dto.fcmToken, platform: dto.platform },
    });
    return { msg: 'Perangkat terdaftar' };
  }

  async deleteMe(userId: string, password: string) {
    const user = await this.findOrThrow(userId);
    if (!user.passwordHash) {
      // Google-only accounts have no password to verify against — refuse rather
      // than silently accepting any value, matching the "Password salah." contract.
      throw new ForbiddenException({ msg: 'Password salah.' });
    }
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      throw new ForbiddenException({ msg: 'Password salah.' });
    }

    const scheduledFor = new Date();
    scheduledFor.setDate(scheduledFor.getDate() + ACCOUNT_DELETION_GRACE_DAYS);
    await this.prisma.user.update({
      where: { id: userId },
      data: { deletionRequestedAt: new Date(), deletionScheduledFor: scheduledFor },
    });
    return { msg: 'Akun dijadwalkan dihapus dalam 30 hari.' };
  }

  private async findOrThrow(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException({ msg: 'Pengguna tidak ditemukan.' });
    return user;
  }
}
