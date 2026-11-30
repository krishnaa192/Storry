
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { ContentType } from '../../common/enums/content-type.enum';
import { PostStatus } from '../../common/enums/post-status.enum';
import { Category } from '../../categories/entities/category.entity';
import { Tag } from '../../tags/entities/tag.entity';
import { Series } from '../../series/entities/series.entity';
import { User } from '../../users/user.entity';
import { View } from '../../views/entities/view.entity';

@Entity('posts')
@Index(['status', 'publishedAt'])
export class Post {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column({ unique: true })
  slug: string;

  @Column({ type: 'simple-enum', enum: ContentType })
  type: ContentType;

  @Column({ type: 'text' })
  content: string;

  @Column({ type: 'text', nullable: true })
  excerpt: string | null;

  @Column({ type: 'varchar', nullable: true })
  coverImage: string | null;

  @Column({ type: 'simple-enum', enum: PostStatus, default: PostStatus.DRAFT })
  status: PostStatus;

  @Column({ default: false })
  featured: boolean;

  @Column({ type: 'int', default: 1 })
  readingTimeMinutes: number;

  @Column({ type: 'int', default: 0 })
  viewsCount: number;

  @ManyToOne(() => Category, (category) => category.posts, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  category: Category | null;

  @Column({ type: 'varchar', nullable: true })
  categoryId: string | null;

  @ManyToMany(() => Tag, (tag) => tag.posts, { cascade: true })
  @JoinTable({ name: 'post_tags' })
  tags: Tag[];

  @ManyToOne(() => Series, (series) => series.chapters, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  series: Series | null;

  @Column({ type: 'varchar', nullable: true })
  seriesId: string | null;

  @Column({ type: 'int', nullable: true })
  chapterNumber: number | null;

  @ManyToOne(() => User, { eager: true, onDelete: 'SET NULL', nullable: true })
  @JoinColumn()
  author: User | null;

  @Column({ type: 'varchar', nullable: true })
  authorId: string | null;

  @Column({ type: 'timestamptz', nullable: true })
  publishedAt: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  scheduledFor: Date | null;

  @OneToMany(() => View, (view) => view.post)
  views: View[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
