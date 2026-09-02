import { IsIn, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ContentType } from '../../common/enums/content-type.enum';

export class QueryPostsDto {
  @IsOptional()
  @IsIn(Object.values(ContentType))
  type?: ContentType;

  @IsOptional()
  @IsString()
  category?: string; // category slug

  @IsOptional()
  @IsString()
  tag?: string; // tag slug

  @IsOptional()
  @IsString()
  series?: string; // series slug

  @IsOptional()
  @IsString()
  q?: string; // search term

  @IsOptional()
  @IsIn(['newest', 'oldest', 'most-read'])
  sort?: 'newest' | 'oldest' | 'most-read';

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 12;
}
