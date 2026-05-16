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
import { SheltersService } from './shelters.service';
import { CreateShelterDto } from './dto/create-shelter.dto';
import { ShelterResponseDto } from './dto/shelter-response.dto';

@Controller('shelters')
export class SheltersController {
  constructor(private sheltersService: SheltersService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createShelter(
    @Body() createShelterDto: CreateShelterDto & { userId: number },
  ): Promise<ShelterResponseDto> {
    const { userId, ...dto } = createShelterDto;
    return this.sheltersService.createShelter(userId, dto);
  }

  @Get()
  async getAllShelters(): Promise<ShelterResponseDto[]> {
    return this.sheltersService.getAllShelters();
  }

  @Get('user/:userId')
  async getSheltersByUser(@Param('userId') userId: string): Promise<ShelterResponseDto[]> {
    return this.sheltersService.getSheltersByUser(parseInt(userId));
  }

  @Get(':id')
  async getShelterById(@Param('id') shelterId: string): Promise<ShelterResponseDto> {
    return this.sheltersService.getShelterById(parseInt(shelterId));
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  async updateShelter(
    @Param('id') shelterId: string,
    @Body() updateShelterDto: Partial<CreateShelterDto> & { userId: number },
  ): Promise<ShelterResponseDto> {
    const { userId, ...dto } = updateShelterDto;
    return this.sheltersService.updateShelter(parseInt(shelterId), userId, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async deleteShelter(
    @Param('id') shelterId: string,
    @Body() body: { userId: number },
  ): Promise<{ message: string }> {
    return this.sheltersService.deleteShelter(parseInt(shelterId), body.userId);
  }
}
