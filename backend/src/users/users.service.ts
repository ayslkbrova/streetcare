import { Injectable, NotFoundException } from '@nestjs/common';
import { UserEntity } from '../database/entities/user.entity';
import { ProfileEntity } from '../database/entities/profile.entity';
import { displayName } from '../common/user-display';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { PublicUserDto, UserResponseDto } from './dto/user-response.dto';

@Injectable()
export class UsersService {
  async getMe(userId: number): Promise<UserResponseDto> {
    const user = await this.getOrFail(userId);
    const p = user.profile;
    return {
      id: user.id,
      email: user.email,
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

  private async getOrFail(userId: number): Promise<UserEntity> {
    const user = await UserEntity.findOne({ where: { id: userId }, relations: { profile: true } });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }
}
