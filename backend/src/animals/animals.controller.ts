import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { AnimalsService } from './animals.service';
import { CreateInjuredAnimalDto } from './dto/create-injured-animal.dto';
import { UpdateInjuredAnimalDto } from './dto/update-injured-animal.dto';
import { CreateLostFoundDto } from './dto/create-lost-found.dto';
import { UpdateLostFoundDto } from './dto/update-lost-found.dto';
import type { InjuredAnimalResponseDto, LostFoundResponseDto } from './dto/animal-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { JwtPayload } from '../auth/jwt-payload';

@Controller('animals')
export class AnimalsController {
  constructor(private readonly animalsService: AnimalsService) {}

  // ---------- INJURED ----------
  @Get('injured')
  findAllInjured(): Promise<InjuredAnimalResponseDto[]> {
    return this.animalsService.findAllInjured();
  }

  @Get('injured/me')
  @UseGuards(JwtAuthGuard)
  findMyInjured(@CurrentUser() user: JwtPayload): Promise<InjuredAnimalResponseDto[]> {
    return this.animalsService.findAllInjured(user.sub);
  }

  @Get('injured/:id')
  findInjured(@Param('id', ParseIntPipe) id: number): Promise<InjuredAnimalResponseDto> {
    return this.animalsService.findInjured(id);
  }

  @Post('injured')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  createInjured(@CurrentUser() user: JwtPayload, @Body() dto: CreateInjuredAnimalDto): Promise<InjuredAnimalResponseDto> {
    return this.animalsService.createInjured(user.sub, dto);
  }

  @Put('injured/:id')
  @UseGuards(JwtAuthGuard)
  updateInjured(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: JwtPayload,
    @Body() dto: UpdateInjuredAnimalDto,
  ): Promise<InjuredAnimalResponseDto> {
    return this.animalsService.updateInjured(id, user.sub, dto);
  }

  @Delete('injured/:id')
  @UseGuards(JwtAuthGuard)
  removeInjured(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: JwtPayload): Promise<{ message: string }> {
    return this.animalsService.removeInjured(id, user.sub);
  }

  // ---------- LOST / FOUND ----------
  @Get('lost-found')
  findAllLostFound(): Promise<LostFoundResponseDto[]> {
    return this.animalsService.findAllLostFound();
  }

  @Get('lost-found/me')
  @UseGuards(JwtAuthGuard)
  findMyLostFound(@CurrentUser() user: JwtPayload): Promise<LostFoundResponseDto[]> {
    return this.animalsService.findAllLostFound(user.sub);
  }

  @Get('lost-found/:id')
  findLostFound(@Param('id', ParseIntPipe) id: number): Promise<LostFoundResponseDto> {
    return this.animalsService.findLostFound(id);
  }

  @Post('lost-found')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  createLostFound(@CurrentUser() user: JwtPayload, @Body() dto: CreateLostFoundDto): Promise<LostFoundResponseDto> {
    return this.animalsService.createLostFound(user.sub, dto);
  }

  @Put('lost-found/:id')
  @UseGuards(JwtAuthGuard)
  updateLostFound(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: JwtPayload,
    @Body() dto: UpdateLostFoundDto,
  ): Promise<LostFoundResponseDto> {
    return this.animalsService.updateLostFound(id, user.sub, dto);
  }

  @Delete('lost-found/:id')
  @UseGuards(JwtAuthGuard)
  removeLostFound(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: JwtPayload): Promise<{ message: string }> {
    return this.animalsService.removeLostFound(id, user.sub);
  }
}
