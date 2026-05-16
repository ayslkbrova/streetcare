import { Module } from '@nestjs/common';
import { SheltersService } from './shelters.service';
import { SheltersController } from './shelters.controller';

@Module({
  imports: [],
  providers: [SheltersService],
  controllers: [SheltersController],
  exports: [SheltersService],
})
export class SheltersModule {}
