import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Post } from '../posts/entities/post.entity';
import { Series } from '../series/entities/series.entity';
import { Category } from '../categories/entities/category.entity';
import { Tag } from '../tags/entities/tag.entity';
import { PostStatus } from '../common/enums/post-status.enum';

// A single global-search endpoint across titles, content, categories, tags
// and series - kept as straightforward LIKE queries. For a personal site's
// scale this is fast enough; swapping in full-text search later only
// touches this file.
@Injectable()
export class SearchService {
  constructor(
    @InjectRepository(Post) private postsRepo: Repository<Post>,
    @InjectRepository(Series) private seriesRepo: Repository<Series>,
    @InjectRepository(Category) private categoriesRepo: Repository<Category>,
    @InjectRepository(Tag) private tagsRepo: Repository<Tag>,
  ) {}

  async search(q: string) {
    if (!q?.trim()) return { posts: [], series: [], categories: [], tags: [] };
    const like = `%${q}%`;

    const [posts, series, categories, tags] = await Promise.all([
      this.postsRepo
        .createQueryBuilder('post')
        .leftJoinAndSelect('post.category', 'category')
        .where('post.status = :status', { status: PostStatus.PUBLISHED })
        .andWhere('(post.title LIKE :q OR post.content LIKE :q OR post.excerpt LIKE :q)', { q: like })
        .take(20)
        .getMany(),
      this.seriesRepo
        .createQueryBuilder('series')
        .where('series.title LIKE :q OR series.description LIKE :q', { q: like })
        .take(10)
        .getMany(),
      this.categoriesRepo.createQueryBuilder('c').where('c.name LIKE :q', { q: like }).take(10).getMany(),
      this.tagsRepo.createQueryBuilder('t').where('t.name LIKE :q', { q: like }).take(10).getMany(),
    ]);

    return { posts, series, categories, tags };
  }
}
