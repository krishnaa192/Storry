import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  MinLength,
} from 'class-validator';
import { ContentType } from '../../common/enums/content-type.enum';
import { PostStatus } from '../../common/enums/post-status.enum';

export class CreatePostDto {
  @IsString()
  @MinLength(1)
  title: string;

  @IsEnum(ContentType)
  type: ContentType;

  @IsString()
  content: string;

  @IsOptional()
  @IsString()
  excerpt?: string;

  @IsOptional()
  @IsString()
  coverImage?: string;

  @IsOptional()
  @IsEnum(PostStatus)
  status?: PostStatus;

  @IsOptional()
  @IsBoolean()
  featured?: boolean;

  @IsOptional()
  @IsUUID()
  categoryId?: string;

  // Tag names - unknown tags are created on the fly (see posts.service.ts),
  // so the admin never has to pre-create a tag before using it.
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @IsOptional()
  @IsUUID()
  seriesId?: string;

  @IsOptional()
  @IsInt()
  chapterNumber?: number;

  // Required when status = 'scheduled'.
  @IsOptional()
  @IsDateString()
  scheduledFor?: string;
}
