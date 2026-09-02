import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post as HttpPost,
  Query,
} from '@nestjs/common';
import { PostsService } from './posts.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { PostStatus } from '../common/enums/post-status.enum';

// Everything here requires an authenticated admin (see JwtAuthGuard,
// applied globally in main.ts / app.module.ts).
@Controller('admin/posts')
export class PostsAdminController {
  constructor(private readonly postsService: PostsService) {}

  @HttpPost()
  create(@Body() dto: CreatePostDto, @CurrentUser() user: { userId: string }) {
    return this.postsService.create(dto, user.userId);
  }

  @Get()
  findAll(@Query('status') status?: PostStatus) {
    return this.postsService.findAllForAdmin(status);
  }

  @Get('drafts')
  drafts() {
    return this.postsService.findDrafts();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.postsService.findOneForAdmin(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdatePostDto) {
    return this.postsService.update(id, dto);
  }

  @HttpPost(':id/publish')
  publish(@Param('id') id: string) {
    return this.postsService.publish(id);
  }

  @HttpPost(':id/unpublish')
  unpublish(@Param('id') id: string) {
    return this.postsService.unpublish(id);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.postsService.remove(id);
  }
}
