import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as fs from 'fs';
import * as path from 'path';
import { Media } from './entities/media.entity';
import { MediaType } from '../common/enums/media-type.enum';

@Injectable()
export class MediaService {
  constructor(@InjectRepository(Media) private repo: Repository<Media>) {}

  async save(file: Express.Multer.File, altText?: string): Promise<Media> {
    const type = this.inferType(file.mimetype);
    const media = this.repo.create({
      filename: file.filename,
      url: `/media-files/${file.filename}`,
      type,
      mimeType: file.mimetype,
      size: file.size,
      altText: altText ?? null,
    });
    return this.repo.save(media);
  }

  findAll(type?: MediaType): Promise<Media[]> {
    return this.repo.find({
      where: type ? { type } : {},
      order: { createdAt: 'DESC' },
    });
  }

  search(query: string): Promise<Media[]> {
    return this.repo
      .createQueryBuilder('media')
      .where('media.filename LIKE :q OR media.altText LIKE :q', { q: `%${query}%` })
      .orderBy('media.createdAt', 'DESC')
      .getMany();
  }

  async remove(id: string, mediaDir: string): Promise<void> {
    const media = await this.repo.findOne({ where: { id } });
    if (!media) throw new NotFoundException('Media not found');
    const filePath = path.join(mediaDir, media.filename);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    await this.repo.remove(media);
  }

  private inferType(mimetype: string): MediaType {
    if (mimetype.startsWith('image/')) return MediaType.IMAGE;
    if (mimetype.startsWith('audio/')) return MediaType.AUDIO;
    if (mimetype.startsWith('video/')) return MediaType.VIDEO;
    return MediaType.IMAGE;
  }
}
