import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Series } from './entities/series.entity';
import { CreateSeriesDto } from './dto/create-series.dto';
import { UpdateSeriesDto } from './dto/update-series.dto';
import { toSlug, uniqueSlug } from '../common/utils/slugify';
import { PostStatus } from '../common/enums/post-status.enum';

@Injectable()
export class SeriesService {
  constructor(@InjectRepository(Series) private repo: Repository<Series>) {}

  async create(dto: CreateSeriesDto): Promise<Series> {
    const slug = await uniqueSlug(toSlug(dto.title), (c) => this.repo.exist({ where: { slug: c } }));
    return this.repo.save(this.repo.create({ ...dto, slug }));
  }

  async update(id: string, dto: UpdateSeriesDto): Promise<Series> {
    const series = await this.findOneOrFail(id);
    Object.assign(series, dto);
    return this.repo.save(series);
  }

  async remove(id: string): Promise<void> {
    const series = await this.findOneOrFail(id);
    await this.repo.remove(series);
  }

  findAll(): Promise<Series[]> {
    return this.repo.find({ order: { createdAt: 'DESC' } });
  }

  async findOneOrFail(id: string): Promise<Series> {
    const series = await this.repo.findOne({ where: { id } });
    if (!series) throw new NotFoundException('Series not found');
    return series;
  }

  /** Public: series with its published chapters, ordered by chapter number. */
  async findBySlugWithChapters(slug: string): Promise<Series> {
    const series = await this.repo.findOne({
      where: { slug },
      relations: ['chapters'],
    });
    if (!series) throw new NotFoundException('Series not found');
    series.chapters = (series.chapters ?? [])
      .filter((c) => c.status === PostStatus.PUBLISHED)
      .sort((a, b) => (a.chapterNumber ?? 0) - (b.chapterNumber ?? 0));
    return series;
  }

  findAllPublicSummaries(): Promise<Series[]> {
    return this.repo.find({ order: { updatedAt: 'DESC' } });
  }
}
