import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { SeriesService } from './series.service';
import { CreateSeriesDto } from './dto/create-series.dto';
import { UpdateSeriesDto } from './dto/update-series.dto';
import { Public } from '../common/decorators/public.decorator';

@Controller()
export class SeriesController {
  constructor(private readonly seriesService: SeriesService) {}

  @Public()
  @Get('series')
  findAll() {
    return this.seriesService.findAllPublicSummaries();
  }

  @Public()
  @Get('series/:slug')
  findOne(@Param('slug') slug: string) {
    return this.seriesService.findBySlugWithChapters(slug);
  }
}

@Controller('admin/series')
export class SeriesAdminController {
  constructor(private readonly seriesService: SeriesService) {}

  @Post()
  create(@Body() dto: CreateSeriesDto) {
    return this.seriesService.create(dto);
  }

  @Get()
  findAll() {
    return this.seriesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.seriesService.findOneOrFail(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateSeriesDto) {
    return this.seriesService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.seriesService.remove(id);
  }
}
