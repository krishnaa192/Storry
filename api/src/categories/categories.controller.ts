import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { IsOptional, IsString, MinLength } from 'class-validator';
import { CategoriesService } from './categories.service';
import { Public } from '../common/decorators/public.decorator';

class UpsertCategoryDto {
  @IsString()
  @MinLength(1)
  name: string;

  @IsOptional()
  @IsString()
  description?: string;
}

@Controller()
export class CategoriesController {
  constructor(private readonly service: CategoriesService) {}

  @Public()
  @Get('categories')
  findAll() {
    return this.service.findAll();
  }
}

@Controller('admin/categories')
export class CategoriesAdminController {
  constructor(private readonly service: CategoriesService) {}

  @Post()
  create(@Body() dto: UpsertCategoryDto) {
    return this.service.create(dto.name, dto.description);
  }

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpsertCategoryDto) {
    return this.service.update(id, dto.name, dto.description);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
