import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Put, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { PublicUserDto, UserResponseDto } from './dto/user-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { JwtPayload } from '../auth/jwt-payload';
import { NotificationSettingsDto } from './dto/notification-settings.dto';

// The old GET /users (list of every user + email) and PUT/DELETE /users/:id
// (anyone could edit or delete anyone) are replaced by /users/me.
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @UseGuards(JwtAuthGuard)
  getMe(@CurrentUser() user: JwtPayload): Promise<UserResponseDto> {
    return this.usersService.getMe(user.sub);
  }

  @Get('me/notification-settings')
  @UseGuards(JwtAuthGuard)
  getNotificationSettings(@CurrentUser() user: JwtPayload) {
    return this.usersService.getNotificationSettings(user.sub);
  }

  @Patch('me/notification-settings')
  @UseGuards(JwtAuthGuard)
  updateNotificationSettings(
    @CurrentUser() user: JwtPayload,
    @Body() dto: NotificationSettingsDto,
  ) {
    return this.usersService.updateNotificationSettings(user.sub, dto);
  }

  @Put('me')
  @UseGuards(JwtAuthGuard)
  updateMe(@CurrentUser() user: JwtPayload, @Body() dto: UpdateProfileDto): Promise<UserResponseDto> {
    return this.usersService.updateMe(user.sub, dto);
  }

  @Delete('me')
  @UseGuards(JwtAuthGuard)
  deleteMe(@CurrentUser() user: JwtPayload): Promise<{ message: string }> {
    return this.usersService.deleteMe(user.sub);
  }

  @Get(':id')
  getPublic(@Param('id', ParseIntPipe) id: number): Promise<PublicUserDto> {
    return this.usersService.getPublic(id);
  }
}
