
import {
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
  Body,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { existsSync, mkdirSync } from 'fs';
import { v4 as uuid } from 'uuid';
import { MediaService } from './media.service';
import { MediaType } from '../common/enums/media-type.enum';

const MEDIA_DIR = process.env.MEDIA_DIR
  ? process.env.MEDIA_DIR
  : process.env.VERCEL
    ? '/tmp/media-storage'
    : join(process.cwd(), 'media-storage');

if (!existsSync(MEDIA_DIR)) {
  mkdirSync(MEDIA_DIR, { recursive: true });
}

@Controller('admin/media')
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: MEDIA_DIR,
        filename: (_req, file, cb) => {
          cb(null, `${uuid()}${extname(file.originalname)}`);
        },
      }),
      limits: { fileSize: 200 * 1024 * 1024 },
    }),
  )
  upload(
    @UploadedFile() file: Express.Multer.File,
    @Body('altText') altText?: string,
  ) {
    return this.mediaService.save(file, altText);
  }

  @Get()
  findAll(@Query('type') type?: MediaType, @Query('q') q?: string) {
    if (q) return this.mediaService.search(q);
    return this.mediaService.findAll(type);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.mediaService.remove(id, MEDIA_DIR);
  }
}
