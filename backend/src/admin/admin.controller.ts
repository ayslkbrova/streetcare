import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import type { JwtPayload } from '../auth/jwt-payload';
import { UserRole } from '../database/entities/user.entity';
import { AdminService } from './admin.service';
import { DeleteContentDto, UpdateShelterStatusDto, UpdateUserAdminDto } from './dto/admin-mutations.dto';
import { AdminContentQueryDto, AdminSheltersQueryDto, AdminUsersQueryDto, PaginationQueryDto } from './dto/admin-queries.dto';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('stats')
  getStats() {
    return this.adminService.getStats();
  }

  @Get('shelters')
  getShelters(@Query() query: AdminSheltersQueryDto) {
    return this.adminService.getShelters(query);
  }

  @Patch('shelters/:id/status')
  updateShelterStatus(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() admin: JwtPayload,
    @Body() dto: UpdateShelterStatusDto,
  ) {
    return this.adminService.updateShelterStatus(admin.sub, id, dto);
  }

  @Get('content')
  getContent(@Query() query: AdminContentQueryDto) {
    return this.adminService.getContent(query);
  }

  @Delete('content/:type/:id')
  deleteContent(
    @Param('type') type: string,
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() admin: JwtPayload,
    @Body() dto: DeleteContentDto,
  ) {
    return this.adminService.deleteContent(admin.sub, type, id, dto);
  }

  @Get('users')
  getUsers(@Query() query: AdminUsersQueryDto) {
    return this.adminService.getUsers(query);
  }

  @Patch('users/:id')
  updateUser(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() admin: JwtPayload,
    @Body() dto: UpdateUserAdminDto,
  ) {
    return this.adminService.updateUser(admin.sub, id, dto);
  }

  @Get('actions')
  getActions(@Query() query: PaginationQueryDto) {
    return this.adminService.getActions(query);
  }
}
