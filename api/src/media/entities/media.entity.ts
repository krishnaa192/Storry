import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { MediaType } from '../../common/enums/media-type.enum';

// A reusable media library item. Posts reference these by URL (in their
// content, or as coverImageId) rather than owning the file themselves, so
// one uploaded image/audio/video can be reused across many pieces.
@Entity('media')
export class Media {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  filename: string;

  @Column()
  url: string;

  @Column({ type: 'simple-enum', enum: MediaType })
  type: MediaType;

  @Column()
  mimeType: string;

  @Column({ type: 'int' })
  size: number;

  @Column({ type: 'varchar', nullable: true })
  altText: string | null;

  @CreateDateColumn()
  createdAt: Date;
}
