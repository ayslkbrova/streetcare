import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AnimalsService } from './animals.service';
import { CreateInjuredAnimalDto } from './dto/create-injured-animal.dto';
import { CreateLostFoundDto } from './dto/create-lost-found.dto';
import { AnimalResponseDto } from './dto/animal-response.dto';

@Controller('animals')
export class AnimalsController {
  constructor(private animalsService: AnimalsService) {}

  // INJURED ANIMALS
  @Post('injured')
  @HttpCode(HttpStatus.CREATED)
  async createInjuredAnimal(
    @Body() createDto: CreateInjuredAnimalDto & { userId: number },
  ): Promise<AnimalResponseDto> {
    const { userId, ...dto } = createDto;
    return this.animalsService.createInjuredAnimal(userId, dto);
  }

  @Get('injured')
  async getInjuredAnimals(): Promise<AnimalResponseDto[]> {
    return this.animalsService.getInjuredAnimals();
  }

  @Get('injured/:id')
  async getInjuredAnimalById(@Param('id') animalId: string): Promise<AnimalResponseDto> {
    return this.animalsService.getInjuredAnimalById(parseInt(animalId));
  }

  @Put('injured/:id')
  @HttpCode(HttpStatus.OK)
  async updateInjuredAnimal(
    @Param('id') animalId: string,
    @Body() updateDto: Partial<CreateInjuredAnimalDto> & { userId: number },
  ): Promise<AnimalResponseDto> {
    const { userId, ...dto } = updateDto;
    return this.animalsService.updateInjuredAnimal(parseInt(animalId), userId, dto);
  }

  @Delete('injured/:id')
  @HttpCode(HttpStatus.OK)
  async deleteInjuredAnimal(
    @Param('id') animalId: string,
    @Body() body: { userId: number },
  ): Promise<{ message: string }> {
    return this.animalsService.deleteInjuredAnimal(parseInt(animalId), body.userId);
  }

  // LOST/FOUND ANIMALS
  @Post('lost-found')
  @HttpCode(HttpStatus.CREATED)
  async createLostFoundAnimal(
    @Body() createDto: CreateLostFoundDto & { userId: number },
  ): Promise<AnimalResponseDto> {
    const { userId, ...dto } = createDto;
    return this.animalsService.createLostFoundAnimal(userId, dto);
  }

  @Get('lost-found')
  async getLostFoundAnimals(): Promise<AnimalResponseDto[]> {
    return this.animalsService.getLostFoundAnimals();
  }

  @Get('lost-found/:id')
  async getLostFoundAnimalById(@Param('id') animalId: string): Promise<AnimalResponseDto> {
    return this.animalsService.getLostFoundAnimalById(parseInt(animalId));
  }

  @Put('lost-found/:id')
  @HttpCode(HttpStatus.OK)
  async updateLostFoundAnimal(
    @Param('id') animalId: string,
    @Body() updateDto: Partial<CreateLostFoundDto> & { userId: number },
  ): Promise<AnimalResponseDto> {
    const { userId, ...dto } = updateDto;
    return this.animalsService.updateLostFoundAnimal(parseInt(animalId), userId, dto);
  }

  @Delete('lost-found/:id')
  @HttpCode(HttpStatus.OK)
  async deleteLostFoundAnimal(
    @Param('id') animalId: string,
    @Body() body: { userId: number },
  ): Promise<{ message: string }> {
    return this.animalsService.deleteLostFoundAnimal(parseInt(animalId), body.userId);
  }
}
