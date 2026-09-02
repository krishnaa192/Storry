import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './entities/category.entity';
import { toSlug, uniqueSlug } from '../common/utils/slugify';

@Injectable()
export class CategoriesService {
  constructor(@InjectRepository(Category) private repo: Repository<Category>) {}

  async create(name: string, description?: string): Promise<Category> {
    const slug = await uniqueSlug(toSlug(name), (c) => this.repo.exist({ where: { slug: c } }));
    return this.repo.save(this.repo.create({ name, slug, description: description ?? null }));
  }

  findAll(): Promise<Category[]> {
    return this.repo.find({ order: { name: 'ASC' } });
  }

  async update(id: string, name?: string, description?: string): Promise<Category> {
    const category = await this.findOneOrFail(id);
    if (name) {
      category.name = name;
      category.slug = await uniqueSlug(toSlug(name), (c) =>
        this.repo.exist({ where: { slug: c } }).then((e) => e && c !== category.slug),
      );
    }
    if (description !== undefined) category.description = description;
    return this.repo.save(category);
  }

  async remove(id: string): Promise<void> {
    const category = await this.findOneOrFail(id);
    await this.repo.remove(category);
  }

  private async findOneOrFail(id: string): Promise<Category> {
    const category = await this.repo.findOne({ where: { id } });
    if (!category) throw new NotFoundException('Category not found');
    return category;
  }
}
