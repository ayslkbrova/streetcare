import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { UserEntity } from '../database/entities/user.entity';
import { ProfileEntity } from '../database/entities/profile.entity';
import { displayName } from '../common/user-display';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { PublicUserDto, UserResponseDto } from './dto/user-response.dto';
import { NotificationSettingsDto } from './dto/notification-settings.dto';

@Injectable()
export class UsersService {
  constructor(private readonly dataSource: DataSource) {}

  async getMe(userId: number): Promise<UserResponseDto> {
    const user = await this.getOrFail(userId);
    const p = user.profile;
    return {
      id: user.id,
      email: user.email,
      role: user.role,
      profile: {
        firstName: p?.firstName ?? '',
        lastName: p?.lastName ?? '',
        bio: p?.bio ?? null,
        avatar: p?.avatar ?? null,
        phone: p?.phone ?? null,
        address: p?.address ?? null,
      },
      createdAt: user.created_at,
    };
  }

  async getPublic(userId: number): Promise<PublicUserDto> {
    const user = await this.getOrFail(userId);
    return {
      id: user.id,
      name: displayName(user),
      bio: user.profile?.bio ?? null,
      avatar: user.profile?.avatar ?? null,
      createdAt: user.created_at,
    };
  }

  async updateMe(userId: number, dto: UpdateProfileDto): Promise<UserResponseDto> {
    await this.getOrFail(userId);

    let profile = await ProfileEntity.findOne({ where: { user_id: userId } });
    if (!profile) profile = ProfileEntity.create({ user_id: userId });

    if (dto.firstName !== undefined) profile.firstName = dto.firstName;
    if (dto.lastName !== undefined) profile.lastName = dto.lastName;
    if (dto.bio !== undefined) profile.bio = dto.bio;
    if (dto.avatar !== undefined) profile.avatar = dto.avatar;
    if (dto.phone !== undefined) profile.phone = dto.phone;
    if (dto.address !== undefined) profile.address = dto.address;

    await profile.save();
    return this.getMe(userId);
  }

  async deleteMe(userId: number): Promise<{ message: string }> {
    const user = await this.getOrFail(userId);
    await user.remove(); // posts/reports/profile are removed by ON DELETE CASCADE
    return { message: 'Account deleted successfully' };
  }

  async getNotificationSettings(userId: number) {
    const [settings] = await this.dataSource.query(
      `SELECT notify_enabled AS enabled,
              ST_Y(notify_location::geometry) AS latitude,
              ST_X(notify_location::geometry) AS longitude,
              notify_radius_m AS "radiusM"
       FROM users
       WHERE id = $1`,
      [userId],
    );
    if (!settings) throw new NotFoundException('User not found');
    return {
      enabled: settings.enabled,
      latitude: settings.latitude == null ? null : Number(settings.latitude),
      longitude: settings.longitude == null ? null : Number(settings.longitude),
      radiusM: Number(settings.radiusM),
    };
  }

  async updateNotificationSettings(userId: number, dto: NotificationSettingsDto) {
    const hasLatitude = dto.latitude !== undefined;
    const hasLongitude = dto.longitude !== undefined;
    if (hasLatitude !== hasLongitude) {
      throw new BadRequestException('Latitude and longitude must be provided together');
    }
    if (hasLatitude && ((dto.latitude === null) !== (dto.longitude === null))) {
      throw new BadRequestException('Latitude and longitude must both be null to clear the location');
    }
    if (dto.radiusM !== undefined && ![100, 200, 500, 1000, 5000].includes(dto.radiusM)) {
      throw new BadRequestException('radiusM must be one of 100, 200, 500, 1000, or 5000');
    }
    await this.dataSource.query(
      `UPDATE users
       SET notify_enabled = COALESCE($2, notify_enabled),
           notify_radius_m = COALESCE($3, notify_radius_m),
           notify_location = CASE
             WHEN $4::boolean = false THEN notify_location
             WHEN $5::boolean THEN ST_SetSRID(ST_MakePoint($6, $7), 4326)::geography
             ELSE NULL
           END
       WHERE id = $1`,
      [
        userId,
        dto.enabled ?? null,
        dto.radiusM ?? null,
        hasLatitude,
        dto.latitude !== null && dto.latitude !== undefined,
        dto.longitude ?? null,
        dto.latitude ?? null,
      ],
    );
    return this.getNotificationSettings(userId);
  }

  private async getOrFail(userId: number): Promise<UserEntity> {
    const user = await UserEntity.findOne({ where: { id: userId }, relations: { profile: true } });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }
}
