import { Controller, Get, Param, Query, Req } from '@nestjs/common';
import { Request } from 'express';
import * as crypto from 'crypto';
import { PostsService } from './posts.service';
import { QueryPostsDto } from './dto/query-posts.dto';
import { Public } from '../common/decorators/public.decorator';

// Everything here is public reading - no auth, no writing.
@Controller()
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Public()
  @Get('writing')
  list(@Query() query: QueryPostsDto) {
    return this.postsService.findPublished(query);
  }

  @Public()
  @Get('writing/featured')
  featured(@Query('limit') limit?: string) {
    return this.postsService.findFeatured(limit ? Number(limit) : undefined);
  }

  @Public()
  @Get('writing/latest')
  latest(@Query('limit') limit?: string) {
    return this.postsService.findLatest(limit ? Number(limit) : undefined);
  }

  @Public()
  @Get('writing/:slug')
  async detail(@Param('slug') slug: string, @Req() req: Request) {
    const post = await this.postsService.findBySlug(slug);
    const fingerprint = crypto
      .createHash('sha256')
      .update(`${req.ip}:${req.headers['user-agent'] ?? ''}`)
      .digest('hex');
    await this.postsService.recordView(post, fingerprint);

    const [adjacent, related] = await Promise.all([
      this.postsService.findAdjacent(post),
      this.postsService.findRelated(post),
    ]);
    return { post, ...adjacent, related };
  }
}
