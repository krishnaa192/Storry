import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { IsString, MinLength } from 'class-validator';
import { TagsService } from './tags.service';
import { Public } from '../common/decorators/public.decorator';

class CreateTagDto {
  @IsString()
  @MinLength(1)
  name: string;
}

@Controller()
export class TagsController {
  constructor(private readonly service: TagsService) {}

  @Public()
  @Get('tags')
  findAll() {
    return this.service.findAll();
  }
}

@Controller('admin/tags')
export class TagsAdminController {
  constructor(private readonly service: TagsService) {}

  @Post()
  create(@Body() dto: CreateTagDto) {
    return this.service.create(dto.name);
  }

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
