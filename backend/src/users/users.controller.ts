import {
  Controller,
  Get,
  Put,
  Delete,
  Param,
  Body,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UserResponseDto } from './dto/user-response.dto';

@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get()
  async getAllUsers(): Promise<UserResponseDto[]> {
    return this.usersService.getAllUsers();
  }

  @Get(':id')
  async getUserProfile(@Param('id') userId: string): Promise<UserResponseDto> {
    return this.usersService.getUserProfile(parseInt(userId));
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  async updateUserProfile(
    @Param('id') userId: string,
    @Body() updateProfileDto: UpdateProfileDto,
  ): Promise<UserResponseDto> {
    return this.usersService.updateUserProfile(
      parseInt(userId),
      updateProfileDto,
    );
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async deleteUser(@Param('id') userId: string): Promise<{ message: string }> {
    return this.usersService.deleteUser(parseInt(userId));
  }
}
