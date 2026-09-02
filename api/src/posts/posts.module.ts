import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { Post } from './entities/post.entity';
import { Tag } from '../tags/entities/tag.entity';
import { View } from '../views/entities/view.entity';
import { PostsService } from './posts.service';
import { PostsController } from './posts.controller';
import { PostsAdminController } from './posts.admin.controller';
import { PostsScheduler } from './posts.scheduler';

@Module({
  imports: [TypeOrmModule.forFeature([Post, Tag, View]), ScheduleModule.forRoot()],
  controllers: [PostsController, PostsAdminController],
  providers: [PostsService, PostsScheduler],
  exports: [PostsService],
})
export class PostsModule {}
