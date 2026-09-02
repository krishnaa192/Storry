import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Post } from './entities/post.entity';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { QueryPostsDto } from './dto/query-posts.dto';
import { PostStatus } from '../common/enums/post-status.enum';
import { toSlug, uniqueSlug } from '../common/utils/slugify';
import { estimateReadingTime } from '../common/utils/reading-time';
import { Tag } from '../tags/entities/tag.entity';
import { View } from '../views/entities/view.entity';
import * as crypto from 'crypto';

@Injectable()
export class PostsService {
  constructor(
    @InjectRepository(Post) private postsRepo: Repository<Post>,
    @InjectRepository(Tag) private tagsRepo: Repository<Tag>,
    @InjectRepository(View) private viewsRepo: Repository<View>,
  ) {}

  // ---- Admin: full CRUD -------------------------------------------------

  async create(dto: CreatePostDto, authorId: string): Promise<Post> {
    const slug = await uniqueSlug(toSlug(dto.title), (candidate) =>
      this.postsRepo.exist({ where: { slug: candidate } }),
    );

    const post = this.postsRepo.create({
      title: dto.title,
      slug,
      type: dto.type,
      content: dto.content,
      excerpt: dto.excerpt ?? this.autoExcerpt(dto.content),
      coverImage: dto.coverImage ?? null,
      status: dto.status ?? PostStatus.DRAFT,
      featured: dto.featured ?? false,
      categoryId: dto.categoryId ?? null,
      seriesId: dto.seriesId ?? null,
      chapterNumber: dto.chapterNumber ?? null,
      authorId,
      readingTimeMinutes: estimateReadingTime(dto.content, dto.type),
      scheduledFor: dto.scheduledFor ? new Date(dto.scheduledFor) : null,
      publishedAt: dto.status === PostStatus.PUBLISHED ? new Date() : null,
    });

    if (dto.tags?.length) {
      post.tags = await this.resolveTags(dto.tags);
    }

    return this.postsRepo.save(post);
  }

  async update(id: string, dto: UpdatePostDto): Promise<Post> {
    const post = await this.findOneOrFail(id);

    if (dto.title && dto.title !== post.title) {
      post.title = dto.title;
      post.slug = await uniqueSlug(toSlug(dto.title), (candidate) =>
        this.postsRepo.exist({ where: { slug: candidate } }).then((exists) =>
          // allow keeping its own current slug
          exists && candidate !== post.slug,
        ),
      );
    }

    if (dto.content !== undefined) {
      post.content = dto.content;
      post.readingTimeMinutes = estimateReadingTime(dto.content, dto.type ?? post.type);
    }
    if (dto.type !== undefined) post.type = dto.type;
    if (dto.excerpt !== undefined) post.excerpt = dto.excerpt;
    if (dto.coverImage !== undefined) post.coverImage = dto.coverImage;
    if (dto.featured !== undefined) post.featured = dto.featured;
    if (dto.categoryId !== undefined) post.categoryId = dto.categoryId;
    if (dto.seriesId !== undefined) post.seriesId = dto.seriesId;
    if (dto.chapterNumber !== undefined) post.chapterNumber = dto.chapterNumber;
    if (dto.scheduledFor !== undefined) {
      post.scheduledFor = dto.scheduledFor ? new Date(dto.scheduledFor) : null;
    }

    if (dto.status !== undefined && dto.status !== post.status) {
      post.status = dto.status;
      if (dto.status === PostStatus.PUBLISHED && !post.publishedAt) {
        post.publishedAt = new Date();
      }
      if (dto.status === PostStatus.DRAFT) {
        post.publishedAt = null;
      }
    }

    if (dto.tags) {
      post.tags = await this.resolveTags(dto.tags);
    }

    return this.postsRepo.save(post);
  }

  async publish(id: string): Promise<Post> {
    const post = await this.findOneOrFail(id);
    post.status = PostStatus.PUBLISHED;
    post.publishedAt = post.publishedAt ?? new Date();
    post.scheduledFor = null;
    return this.postsRepo.save(post);
  }

  async unpublish(id: string): Promise<Post> {
    const post = await this.findOneOrFail(id);
    post.status = PostStatus.DRAFT;
    return this.postsRepo.save(post);
  }

  async remove(id: string): Promise<void> {
    const post = await this.findOneOrFail(id);
    await this.postsRepo.remove(post);
  }

  async findOneForAdmin(id: string): Promise<Post> {
    return this.findOneOrFail(id);
  }

  async findAllForAdmin(status?: PostStatus): Promise<Post[]> {
    return this.postsRepo.find({
      where: status ? { status } : {},
      relations: ['category', 'tags', 'series'],
      order: { updatedAt: 'DESC' },
    });
  }

  async findDrafts(): Promise<Post[]> {
    return this.postsRepo.find({
      where: { status: PostStatus.DRAFT },
      relations: ['category', 'tags'],
      order: { updatedAt: 'DESC' },
    });
  }

  // ---- Public: reading the site -----------------------------------------

  async findPublished(query: QueryPostsDto) {
    const page = query.page ?? 1;
    const limit = Math.min(query.limit ?? 12, 50);

    const qb = this.postsRepo
      .createQueryBuilder('post')
      .leftJoinAndSelect('post.category', 'category')
      .leftJoinAndSelect('post.tags', 'tags')
      .leftJoinAndSelect('post.series', 'series')
      .where('post.status = :status', { status: PostStatus.PUBLISHED });

    if (query.type) qb.andWhere('post.type = :type', { type: query.type });
    if (query.category) qb.andWhere('category.slug = :cat', { cat: query.category });
    if (query.series) qb.andWhere('series.slug = :series', { series: query.series });
    if (query.tag) qb.andWhere('tags.slug = :tag', { tag: query.tag });
    if (query.q) {
      qb.andWhere('(post.title LIKE :q OR post.content LIKE :q OR post.excerpt LIKE :q)', {
        q: `%${query.q}%`,
      });
    }

    if (query.sort === 'oldest') qb.orderBy('post.publishedAt', 'ASC');
    else if (query.sort === 'most-read') qb.orderBy('post.viewsCount', 'DESC');
    else qb.orderBy('post.publishedAt', 'DESC');

    qb.skip((page - 1) * limit).take(limit);

    const [items, total] = await qb.getManyAndCount();
    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findFeatured(limit = 3): Promise<Post[]> {
    return this.postsRepo.find({
      where: { status: PostStatus.PUBLISHED, featured: true },
      relations: ['category', 'tags', 'series'],
      order: { publishedAt: 'DESC' },
      take: limit,
    });
  }

  async findLatest(limit = 6): Promise<Post[]> {
    return this.postsRepo.find({
      where: { status: PostStatus.PUBLISHED },
      relations: ['category', 'tags', 'series'],
      order: { publishedAt: 'DESC' },
      take: limit,
    });
  }

  async findMostViewed(limit = 5): Promise<Post[]> {
    return this.postsRepo.find({
      where: { status: PostStatus.PUBLISHED },
      order: { viewsCount: 'DESC' },
      take: limit,
    });
  }

  async findBySlug(slug: string): Promise<Post> {
    const post = await this.postsRepo.findOne({
      where: { slug, status: PostStatus.PUBLISHED },
      relations: ['category', 'tags', 'series', 'series.chapters'],
    });
    if (!post) throw new NotFoundException('Post not found');
    return post;
  }

  async findAdjacent(post: Post): Promise<{ previous: Post | null; next: Post | null }> {
    const [prev] = await this.postsRepo
      .createQueryBuilder('p')
      .where('p.status = :status', { status: PostStatus.PUBLISHED })
      .andWhere('p.publishedAt < :d', { d: post.publishedAt })
      .orderBy('p.publishedAt', 'DESC')
      .limit(1)
      .getMany();
    const [next] = await this.postsRepo
      .createQueryBuilder('p')
      .where('p.status = :status', { status: PostStatus.PUBLISHED })
      .andWhere('p.publishedAt > :d', { d: post.publishedAt })
      .orderBy('p.publishedAt', 'ASC')
      .limit(1)
      .getMany();
    return { previous: prev ?? null, next: next ?? null };
  }

  async findRelated(post: Post, limit = 4): Promise<Post[]> {
    const tagIds = (post.tags ?? []).map((t) => t.id);
    const qb = this.postsRepo
      .createQueryBuilder('post')
      .leftJoin('post.tags', 'tag')
      .leftJoinAndSelect('post.category', 'category')
      .where('post.status = :status', { status: PostStatus.PUBLISHED })
      .andWhere('post.id != :id', { id: post.id });

    if (tagIds.length) {
      qb.andWhere('tag.id IN (:...tagIds)', { tagIds });
    } else if (post.categoryId) {
      qb.andWhere('post.categoryId = :catId', { catId: post.categoryId });
    }

    return qb.orderBy('post.publishedAt', 'DESC').take(limit).getMany();
  }

  /**
   * Records a view, de-duplicated per-visitor-per-day so refreshing a page
   * doesn't inflate the count. `visitorFingerprint` is a hash the caller
   * derives from IP + user agent - never stored in identifiable form here.
   */
  async recordView(post: Post, visitorFingerprint: string): Promise<void> {
    const today = new Date().toISOString().slice(0, 10);
    const dedupeKey = crypto
      .createHash('sha256')
      .update(`${post.id}:${visitorFingerprint}:${today}`)
      .digest('hex');

    const alreadyViewedToday = await this.viewsRepo.exist({ where: { dedupeKey } });
    if (alreadyViewedToday) return;

    await this.viewsRepo.save(this.viewsRepo.create({ postId: post.id, dedupeKey }));
    await this.postsRepo.increment({ id: post.id }, 'viewsCount', 1);
  }

  // ---- Scheduled publishing ---------------------------------------------

  /** Called by a cron task (see posts.module.ts) every minute. */
  async publishDuePosts(): Promise<number> {
    const due = await this.postsRepo.find({
      where: { status: PostStatus.SCHEDULED },
    });
    const ready = due.filter((p) => p.scheduledFor && p.scheduledFor <= new Date());
    for (const post of ready) {
      post.status = PostStatus.PUBLISHED;
      post.publishedAt = post.scheduledFor ?? new Date();
    }
    if (ready.length) await this.postsRepo.save(ready);
    return ready.length;
  }

  // ---- helpers ------------------------------------------------------------

  private async findOneOrFail(id: string): Promise<Post> {
    const post = await this.postsRepo.findOne({
      where: { id },
      relations: ['category', 'tags', 'series'],
    });
    if (!post) throw new NotFoundException('Post not found');
    return post;
  }

  private autoExcerpt(html: string): string {
    const text = html.replace(/<[^>]*>/g, ' ').trim().replace(/\s+/g, ' ');
    return text.length > 200 ? `${text.slice(0, 197)}...` : text;
  }

  private async resolveTags(names: string[]): Promise<Tag[]> {
    const tags: Tag[] = [];
    for (const raw of names) {
      const name = raw.trim();
      if (!name) continue;
      const slug = toSlug(name);
      let tag = await this.tagsRepo.findOne({ where: { slug } });
      if (!tag) {
        tag = await this.tagsRepo.save(this.tagsRepo.create({ name, slug }));
      }
      tags.push(tag);
    }
    return tags;
  }
}
