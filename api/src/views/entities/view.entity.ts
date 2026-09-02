import { Column, CreateDateColumn, Entity, Index, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Post } from '../../posts/entities/post.entity';

// One row per page view. Kept intentionally minimal (no IP/user tracking
// beyond a same-day dedupe hash) since analytics here is meant to be
// "helpful, not the focus" per the product spec.
@Entity('views')
export class View {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @ManyToOne(() => Post, (post) => post.views, { onDelete: 'CASCADE' })
  post: Post;

  @Column()
  postId: string;

  // A same-day hash of IP+UA, used only to avoid inflating view counts on
  // page refreshes - not stored for any tracking purpose beyond that.
  @Column({ type: 'varchar', nullable: true })
  dedupeKey: string | null;

  @CreateDateColumn()
  viewedAt: Date;
}
