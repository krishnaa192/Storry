import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tag } from './entities/tag.entity';
import { toSlug, uniqueSlug } from '../common/utils/slugify';

@Injectable()
export class TagsService {
  constructor(@InjectRepository(Tag) private repo: Repository<Tag>) {}

  async create(name: string): Promise<Tag> {
    const slug = await uniqueSlug(toSlug(name), (c) => this.repo.exist({ where: { slug: c } }));
    return this.repo.save(this.repo.create({ name, slug }));
  }

  findAll(): Promise<Tag[]> {
    return this.repo.find({ order: { name: 'ASC' } });
  }

  async remove(id: string): Promise<void> {
    const tag = await this.repo.findOne({ where: { id } });
    if (!tag) throw new NotFoundException('Tag not found');
    await this.repo.remove(tag);
  }
}
