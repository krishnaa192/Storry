import { IsEnum, IsOptional, IsString, MinLength } from 'class-validator';
import { SeriesStatus } from '../../common/enums/series-status.enum';

export class CreateSeriesDto {
  @IsString()
  @MinLength(1)
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  coverImage?: string;

  @IsOptional()
  @IsEnum(SeriesStatus)
  status?: SeriesStatus;
}
