import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Post } from '../posts/entities/post.entity';
import { View } from '../views/entities/view.entity';
import { PostStatus } from '../common/enums/post-status.enum';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Post) private postsRepo: Repository<Post>,
    @InjectRepository(View) private viewsRepo: Repository<View>,
  ) {}

  async getStats() {
    const [total, published, drafts, scheduled] = await Promise.all([
      this.postsRepo.count(),
      this.postsRepo.count({ where: { status: PostStatus.PUBLISHED } }),
      this.postsRepo.count({ where: { status: PostStatus.DRAFT } }),
      this.postsRepo.count({ where: { status: PostStatus.SCHEDULED } }),
    ]);

    const totalViewsResult = await this.postsRepo
      .createQueryBuilder('post')
      .select('SUM(post.viewsCount)', 'sum')
      .getRawOne<{ sum: string }>();

    const mostViewed = await this.postsRepo.find({
      where: { status: PostStatus.PUBLISHED },
      order: { viewsCount: 'DESC' },
      take: 5,
    });

    const recentPosts = await this.postsRepo.find({
      order: { updatedAt: 'DESC' },
      take: 8,
      relations: ['category'],
    });

    return {
      totalPosts: total,
      publishedPosts: published,
      draftPosts: drafts,
      scheduledPosts: scheduled,
      totalViews: Number(totalViewsResult?.sum ?? 0),
      mostViewed,
      recentPosts,
    };
  }

  /** Views-over-time for the analytics tab, bucketed by day. */
  async getViewsOverTime(days = 30) {
    const since = new Date();
    since.setDate(since.getDate() - days);

    const rows = await this.viewsRepo
      .createQueryBuilder('view')
      .select("date(view.viewedAt)", 'day')
      .addSelect('COUNT(*)', 'count')
      .where('view.viewedAt >= :since', { since })
      .groupBy('day')
      .orderBy('day', 'ASC')
      .getRawMany<{ day: string; count: string }>();

    return rows.map((r) => ({ day: r.day, count: Number(r.count) }));
  }

  async getViewsPerPost() {
    return this.postsRepo.find({
      where: { status: PostStatus.PUBLISHED },
      select: ['id', 'title', 'slug', 'viewsCount'],
      order: { viewsCount: 'DESC' },
    });
  }
}
