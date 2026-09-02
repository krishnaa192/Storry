import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Series } from './entities/series.entity';
import { SeriesService } from './series.service';
import { SeriesController, SeriesAdminController } from './series.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Series])],
  controllers: [SeriesController, SeriesAdminController],
  providers: [SeriesService],
  exports: [SeriesService],
})
export class SeriesModule {}
