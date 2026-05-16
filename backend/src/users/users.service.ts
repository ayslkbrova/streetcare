import { Injectable, NotFoundException } from '@nestjs/common';
import { UserEntity } from '../database/entities/user.entity';
import { ProfileEntity } from '../database/entities/profile.entity';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UserResponseDto } from './dto/user-response.dto';

@Injectable()
export class UsersService {
  async getUserProfile(userId: number): Promise<UserResponseDto> {
    const user = await UserEntity.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const profile = await ProfileEntity.findOne({ where: { user_id: userId } });

    return {
      id: user.id,
      email: user.email,
      profile: {
        firstName: profile?.firstName || '',
        lastName: profile?.lastName || '',
        bio: profile?.bio || '',
        avatar: profile?.avatar || '',
        phone: profile?.phone || '',
        address: profile?.address || '',
      },
      createdAt: user.created_at,
    };
  }

  async updateUserProfile(
    userId: number,
    updateProfileDto: UpdateProfileDto,
  ): Promise<UserResponseDto> {
    const user = await UserEntity.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    let profile = await ProfileEntity.findOne({ where: { user_id: userId } });
    if (!profile) {
      profile = new ProfileEntity();
      profile.user_id = userId;
    }

    if (updateProfileDto.firstName) profile.firstName = updateProfileDto.firstName;
    if (updateProfileDto.lastName) profile.lastName = updateProfileDto.lastName;
    if (updateProfileDto.bio) profile.bio = updateProfileDto.bio;
    if (updateProfileDto.avatar) profile.avatar = updateProfileDto.avatar;
    if (updateProfileDto.phone) profile.phone = updateProfileDto.phone;
    if (updateProfileDto.address) profile.address = updateProfileDto.address;

    await profile.save();

    return this.getUserProfile(userId);
  }

  async deleteUser(userId: number): Promise<{ message: string }> {
    const user = await UserEntity.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    await user.remove();
    return { message: 'User deleted successfully' };
  }

  async getAllUsers(): Promise<UserResponseDto[]> {
    const users = await UserEntity.find();
    return Promise.all(users.map((user) => this.getUserProfile(user.id)));
  }
}
