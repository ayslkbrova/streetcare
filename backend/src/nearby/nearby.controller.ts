import { Controller, Get, Query } from '@nestjs/common';
import { NearbyService } from './nearby.service';
import { NearbyQueryDto } from './dto/nearby-query.dto';
import { NearbyResponseDto } from './nearby-response.dto';

@Controller('nearby')
export class NearbyController {
  constructor(private readonly nearbyService: NearbyService) {}

  @Get()
  findNearby(@Query() query: NearbyQueryDto): Promise<NearbyResponseDto[]> {
    return this.nearbyService.findNearby(query);
  }
}
